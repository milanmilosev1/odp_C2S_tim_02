import http from "http";
import https from "https";
import { URL } from "url";
import { ApiNode }     from "../../Domain/models/ApiNode";
import { NodeStatus }  from "../../Domain/enums/NodeStatus";
import { LbStrategy }  from "../../Domain/enums/LbStrategy";
import ILoadBalancer, { ProxyResult } from "../../Domain/services/loadBalancer/ILoadBalancer";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import {
  HEALTH_CHECK_INTERVAL_MS,
  HEALTH_CHECK_TIMEOUT,
  LB_DEGRADED_LATENCY_MS,
} from "../../Domain/constants/Constants";


function hashIp(ip: string): number {
  let h = 5381;
  for (let i = 0; i < ip.length; i++) {
    h = ((h << 5) + h) ^ ip.charCodeAt(i);
    h = h >>> 0; 
  }
  return h;
}

function isHealthy(node: ApiNode): boolean {
  return node.status === NodeStatus.HEALTHY || node.status === NodeStatus.DEGRADED;
}

export class LoadBalancer implements ILoadBalancer {
  private nodes: ApiNode[];
  private strategy: LbStrategy;
  private rrIndex: number = 0;
  private healthTimer: NodeJS.Timeout | null = null;

  public constructor(
    nodes: ApiNode[],
    strategy: LbStrategy,
    private readonly logger: ILoggerService,
  ) {
    this.nodes    = nodes;
    this.strategy = strategy;
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  public getNodes(): ApiNode[]       { return this.nodes; }
  public getStrategy(): LbStrategy   { return this.strategy; }
  public setStrategy(s: LbStrategy)  { this.strategy = s; this.logger.info("LB", `Strategy changed → ${s}`); }



  public selectNode(clientIp = "0.0.0.0"): ApiNode | null {
    const healthy  = this.nodes.filter(n => n.status === NodeStatus.HEALTHY);
    const pool     = healthy.length > 0 ? healthy : this.nodes.filter(isHealthy);
    if (pool.length === 0) return null;

    switch (this.strategy) {
      case LbStrategy.ROUND_ROBIN:       return this.roundRobin(pool);
      case LbStrategy.WEIGHTED:          return this.weighted(pool);
      case LbStrategy.LEAST_CONNECTIONS: return this.leastConnections(pool);
      case LbStrategy.IP_HASH:           return this.ipHash(pool, clientIp);
      default:                           return this.roundRobin(pool);
    }
  }

  public async forward(
    method: string,
    path: string,
    headers: Record<string, string | string[] | undefined>,
    body: unknown,
    clientIp = "0.0.0.0",
  ): Promise<ProxyResult> {
    const node = this.selectNode(clientIp);
    if (!node) {
      this.logger.error("LB", "No healthy API node available");
      return { success: false, statusCode: 503, body: { message: "Service unavailable" }, nodeUsed: "none" };
    }

    node.activeConnections++;
    const start = Date.now();

    try {
      const result = await this.proxyRequest(node, method, path, headers, body);
      node.successfulRequests++;
      node.lastLatencyMs = Date.now() - start;
      return { ...result, nodeUsed: node.name };
    } catch (err) {
      node.failedRequests++;
      node.lastLatencyMs = Date.now() - start;
      this.logger.warn("LB", `Proxy to ${node.name} failed: ${String(err)}`);
      return { success: false, statusCode: 502, body: { message: "Bad gateway" }, nodeUsed: node.name };
    } finally {
      node.activeConnections = Math.max(0, node.activeConnections - 1);
    }
  }


  public init(): void {
    void this.runHealthChecks();
    this.healthTimer = setInterval(() => void this.runHealthChecks(), HEALTH_CHECK_INTERVAL_MS);
    this.logger.info("LB", `Started — strategy=${this.strategy}, nodes=${this.nodes.map(n => n.name).join(", ")}`);
  }

  public stop(): void {
    if (this.healthTimer) clearInterval(this.healthTimer);
    this.logger.info("LB", "Stopped health probing");
  }

  

  
  private roundRobin(pool: ApiNode[]): ApiNode {
    const allHealthy = this.nodes.filter(n => n.status === NodeStatus.HEALTHY);
    const target = pool.length > 0 ? pool : allHealthy;
    // map global rrIndex to the pool
    const idx = this.rrIndex % target.length;
    this.rrIndex = (this.rrIndex + 1) % this.nodes.length; 
    return target[idx];
  }

  
  private weighted(pool: ApiNode[]): ApiNode {
    const expanded: ApiNode[] = [];
    for (const node of pool) {
      const w = Math.max(1, node.weight);
      for (let i = 0; i < w; i++) expanded.push(node);
    }
    const idx = this.rrIndex % expanded.length;
    this.rrIndex = (this.rrIndex + 1) % Math.max(expanded.length, 1);
    return expanded[idx];
  }

  private leastConnections(pool: ApiNode[]): ApiNode {
    return pool.reduce((best, cur) =>
      cur.activeConnections < best.activeConnections ? cur : best
    );
  }

  private ipHash(pool: ApiNode[], clientIp: string): ApiNode {
    return pool[hashIp(clientIp) % pool.length];
  }



  public async runHealthChecks(): Promise<void> {
    await Promise.all(this.nodes.map(n => this.probeNode(n)));
    this.logger.info(
      "LB",
      this.nodes.map(n => `${n.name}(${n.status})`).join(" | "),
    );
  }

  private async probeNode(node: ApiNode): Promise<void> {
    const start = Date.now();
    try {
      const latency = await this.httpGet(`${node.url}/api/v1/health`);
      node.lastLatencyMs = latency;
      node.status = latency > LB_DEGRADED_LATENCY_MS ? NodeStatus.DEGRADED : NodeStatus.HEALTHY;
      node.successfulRequests++;
    } catch {
      node.status = NodeStatus.OFFLINE;
      node.failedRequests++;
      node.lastLatencyMs = Date.now() - start;
      this.logger.warn("LB", `Node ${node.name} unreachable`);
    }
    node.lastCheck = new Date();
  }

  private httpGet(rawUrl: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const start  = Date.now();
      const parsed = new URL(rawUrl);
      const lib    = parsed.protocol === "https:" ? https : http;

      const req = lib.get(
        { host: parsed.hostname, port: Number(parsed.port), path: parsed.pathname, timeout: HEALTH_CHECK_TIMEOUT },
        (res) => {
          res.resume(); // drain body
          if ((res.statusCode ?? 500) >= 500) {
            reject(new Error(`HTTP ${res.statusCode}`));
          } else {
            resolve(Date.now() - start);
          }
        },
      );

      req.on("timeout", () => { req.destroy(); reject(new Error("Timeout")); });
      req.on("error",   (e) => reject(e));
    });
  }

  

  private proxyRequest(
    node: ApiNode,
    method: string,
    path: string,
    inHeaders: Record<string, string | string[] | undefined>,
    body: unknown,
  ): Promise<{ success: boolean; statusCode: number; body: unknown }> {
    return new Promise((resolve, reject) => {
      const rawBody  = body != null ? JSON.stringify(body) : undefined;
      const parsed   = new URL(path, node.url);
      const lib      = parsed.protocol === "https:" ? https : http;

      
      const forwardHeaders: Record<string, string> = {
        "content-type": "application/json",
        "x-forwarded-for": (inHeaders["x-forwarded-for"] as string) ?? "",
      };
      if (rawBody) forwardHeaders["content-length"] = Buffer.byteLength(rawBody).toString();
      if (inHeaders["authorization"]) forwardHeaders["authorization"] = inHeaders["authorization"] as string;

      const options: http.RequestOptions = {
        host:    node.host,
        port:    node.port,
        path:    parsed.pathname + (parsed.search ?? ""),
        method:  method.toUpperCase(),
        headers: forwardHeaders,
        timeout: HEALTH_CHECK_TIMEOUT * 5, 
      };

      const req = lib.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(data);
            resolve({ success: (res.statusCode ?? 500) < 400, statusCode: res.statusCode ?? 500, body: parsed });
          } catch {
            resolve({ success: false, statusCode: res.statusCode ?? 500, body: data });
          }
        });
      });

      req.on("timeout", () => { req.destroy(); reject(new Error("Proxy timeout")); });
      req.on("error",   (e) => reject(e));

      if (rawBody) req.write(rawBody);
      req.end();
    });
  }
}
