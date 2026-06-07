import http from "http";
import https from "https";
import { URL } from "url";
import { ApiNode } from "../Domain/models/ApiNode";
import { NodeStatus } from "../Domain/enums/NodeStatus";
import { LbStrategy } from "../Domain/enums/LbStrategy";
import ILoadBalancer, {
  ProxyResult,
} from "../Domain/services/loadBalancer/ILoadBalancer";
import { ILoggerService } from "../Domain/services/logger/ILoggerService";
import { JsonValue } from "../Domain/types/JsonValue";
import {
  HEALTH_CHECK_INTERVAL_MS,
  HEALTH_CHECK_TIMEOUT,
  LB_DEGRADED_LATENCY_MS,
} from "../Domain/constants/Constants";

function hashIp(ip: string): number {
  let h = 5381;

  for (let i = 0; i < ip.length; i++) {
    h = ((h << 5) + h) ^ ip.charCodeAt(i);
    h = h >>> 0;
  }

  return h;
}

export class LoadBalancer implements ILoadBalancer {
  private rrIndex = 0;
  private healthTimer: NodeJS.Timeout | undefined = undefined;

  public constructor(
    private readonly nodes: ApiNode[],
    private readonly strategy: LbStrategy,
    private readonly logger: ILoggerService,
  ) {}

  public getNodes(): ApiNode[] {
    return this.nodes;
  }

  public getStrategy(): LbStrategy {
    return this.strategy;
  }

  /**
   * Strategija se po specifikaciji bira preko LB_STRATEGY environment varijable,
   * zato se ne menja preko kontrolera/rute u runtime-u.
   */
  public setStrategy(_strategy: LbStrategy): void {
    this.logger.warn(
      "LB",
      "Runtime strategy change is disabled. Use LB_STRATEGY env variable.",
    );
  }

  public init(): void {
    void this.runHealthChecks();

    this.healthTimer = setInterval(
      () => void this.runHealthChecks(),
      HEALTH_CHECK_INTERVAL_MS,
    );

    this.logger.info(
      "LB",
      `Started - strategy=${this.strategy}, nodes=${this.nodes
        .map((n) => `${n.name}(${n.url})`)
        .join(", ")}`,
    );
  }

  public stop(): void {
    if (this.healthTimer) {
      clearInterval(this.healthTimer);
      this.healthTimer = undefined;
    }

    this.logger.info("LB", "Stopped health probing");
  }

  public selectNode(clientIp = "0.0.0.0"): ApiNode {
    const healthy = this.nodes.filter((n) => n.status === NodeStatus.HEALTHY);
    const degraded = this.nodes.filter((n) => n.status === NodeStatus.DEGRADED);

    // Po specifikaciji: DEGRADED cvorovi se koriste samo ako nema HEALTHY cvorova.
    const pool = healthy.length > 0 ? healthy : degraded;

    if (pool.length === 0) {
      return new ApiNode("", "", 0, 0);
    }

    switch (this.strategy) {
      case LbStrategy.WEIGHTED:
        return this.weightedRoundRobin(pool);

      case LbStrategy.LEAST_CONNECTIONS:
        return this.leastConnections(pool);

      case LbStrategy.IP_HASH:
        return this.ipHash(pool, clientIp);

      case LbStrategy.ROUND_ROBIN:
      default:
        return this.roundRobin(pool);
    }
  }

  public async forward(
    method: string,
    path: string,
    headers: Record<string, string | string[] | undefined>,
    body: JsonValue | undefined,
    clientIp = "0.0.0.0",
  ): Promise<ProxyResult> {
    const node = this.selectNode(clientIp);

    if (!node) {
      this.logger.error("LB", "No healthy API node available");

      return {
        success: false,
        statusCode: 503,
        body: {
          success: false,
          message: "Service unavailable",
        },
        nodeUsed: "none",
      };
    }

    node.activeConnections++;

    const start = Date.now();

    try {
      const result = await this.proxyRequest(
        node,
        method,
        path,
        headers,
        body,
        clientIp,
      );

      node.successfulRequests++;
      node.lastLatencyMs = Date.now() - start;

      return {
        ...result,
        nodeUsed: node.name,
      };
    } catch (err) {
      node.failedRequests++;
      node.lastLatencyMs = Date.now() - start;

      this.logger.warn("LB", `Proxy to ${node.name} failed: ${String(err)}`);

      return {
        success: false,
        statusCode: 502,
        body: {
          success: false,
          message: "Bad gateway",
        },
        nodeUsed: node.name,
      };
    } finally {
      node.activeConnections = Math.max(0, node.activeConnections - 1);
    }
  }

  public async runHealthChecks(): Promise<void> {
    await Promise.all(this.nodes.map((node) => this.probeNode(node)));

    this.logger.info(
      "LB",
      this.nodes.map((node) => `${node.name}=${node.status}`).join(" | "),
    );
  }

  private roundRobin(pool: ApiNode[]): ApiNode {
    const selected = pool[this.rrIndex % pool.length];
    this.rrIndex = (this.rrIndex + 1) % pool.length;

    return selected;
  }

  private weightedRoundRobin(pool: ApiNode[]): ApiNode {
    const expandedPool: ApiNode[] = [];

    for (const node of pool) {
      const weight = Math.max(1, node.weight);

      for (let i = 0; i < weight; i++) {
        expandedPool.push(node);
      }
    }

    const selected = expandedPool[this.rrIndex % expandedPool.length];
    this.rrIndex = (this.rrIndex + 1) % expandedPool.length;

    return selected;
  }

  private leastConnections(pool: ApiNode[]): ApiNode {
    return pool.reduce((best, current) =>
      current.activeConnections < best.activeConnections ? current : best,
    );
  }

  private ipHash(pool: ApiNode[], clientIp: string): ApiNode {
    return pool[hashIp(clientIp) % pool.length];
  }

  private async probeNode(node: ApiNode): Promise<void> {
    const start = Date.now();

    try {
      const latencyMs = await this.httpGet(`${node.url}/api/v1/health/check`);

      node.lastLatencyMs = latencyMs;
      node.status =
        latencyMs > LB_DEGRADED_LATENCY_MS
          ? NodeStatus.DEGRADED
          : NodeStatus.HEALTHY;

      node.successfulRequests++;
    } catch {
      node.status = NodeStatus.OFFLINE;
      node.failedRequests++;
      node.lastLatencyMs = Date.now() - start;

      this.logger.warn("LB", `API node ${node.name} unreachable`);
    }

    node.lastCheck = new Date();
  }

  private httpGet(rawUrl: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const parsed = new URL(rawUrl);
      const lib = parsed.protocol === "https:" ? https : http;
      const start = Date.now();

      const req = lib.get(
        {
          host: parsed.hostname,
          port: Number(parsed.port),
          path: parsed.pathname + parsed.search,
          timeout: HEALTH_CHECK_TIMEOUT,
        },
        (res) => {
          res.resume();

          if ((res.statusCode ?? 500) >= 400) {
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }

          resolve(Date.now() - start);
        },
      );

      req.on("timeout", () => {
        req.destroy();
        reject(new Error("Health probe timeout"));
      });

      req.on("error", (err) => reject(err));
    });
  }

  private proxyRequest(
    node: ApiNode,
    method: string,
    path: string,
    inHeaders: Record<string, string | string[] | undefined>,
    body: JsonValue | undefined,
    clientIp: string,
  ): Promise<{
    success: boolean;
    statusCode: number;
    body: JsonValue | undefined;
  }> {
    return new Promise((resolve, reject) => {
      const rawBody =
        body !== undefined && !["GET", "HEAD"].includes(method.toUpperCase())
          ? JSON.stringify(body)
          : undefined;

      const parsed = new URL(path, node.url);
      const lib = parsed.protocol === "https:" ? https : http;

      const forwardHeaders: Record<string, string> = {
        "x-forwarded-for": clientIp,
        "x-forwarded-host": this.headerToString(inHeaders.host),
        "x-forwarded-proto": "http",
      };

      const authorization = this.headerToString(inHeaders.authorization);

      if (authorization) {
        forwardHeaders.authorization = authorization;
      }

      const contentType = this.headerToString(inHeaders["content-type"]);

      if (contentType) {
        forwardHeaders["content-type"] = contentType;
      } else if (rawBody) {
        forwardHeaders["content-type"] = "application/json";
      }

      if (rawBody) {
        forwardHeaders["content-length"] = Buffer.byteLength(rawBody).toString();
      }

      const req = lib.request(
        {
          host: node.host,
          port: node.port,
          path: parsed.pathname + parsed.search,
          method: method.toUpperCase(),
          headers: forwardHeaders,
          timeout: HEALTH_CHECK_TIMEOUT * 5,
        },
        (res) => {
          const chunks: Buffer[] = [];

          res.on("data", (chunk: Buffer) => {
            chunks.push(chunk);
          });

          res.on("end", () => {
            const responseText = Buffer.concat(chunks).toString("utf8");
            const statusCode = res.statusCode ?? 500;

            if (!responseText) {
              resolve({
                success: statusCode < 400,
                statusCode,
                body,
              });

              return;
            }

            try {
              resolve({
                success: statusCode < 400,
                statusCode,
                body: JSON.parse(responseText) as JsonValue,
              });
            } catch {
              resolve({
                success: statusCode < 400,
                statusCode,
                body: responseText,
              });
            }
          });
        },
      );

      req.on("timeout", () => {
        req.destroy();
        reject(new Error("Proxy timeout"));
      });

      req.on("error", (err) => reject(err));

      if (rawBody) {
        req.write(rawBody);
      }

      req.end();
    });
  }

  private headerToString(value: string | string[] | undefined): string {
    if (!value) {
      return "";
    }

    return Array.isArray(value) ? value.join(",") : value;
  }
}
