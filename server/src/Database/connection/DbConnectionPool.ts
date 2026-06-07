import mysql, { Pool, PoolConnection } from "mysql2/promise";
import dotenv from "dotenv";
import { DbNode } from "../../Domain/models/DbNode";
import { NodeStatus } from "../../Domain/enums/NodeStatus";
import {
  HEALTH_CHECK_TIMEOUT,
  HEALTH_CHECK_INTERVAL_MS,
} from "../../Domain/constants/Constants";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbLoadBalancer } from "../loadBalancer/DbLoadBalancer";

var cfg = dotenv.config();

console.log(cfg.parsed);

const DB_NAME = process.env.DB_NAME ?? "project_db";

const masterPool: Pool = mysql.createPool({
  host: process.env.DB_MASTER_HOST ?? "localhost",
  port: parseInt(process.env.DB_MASTER_PORT ?? "3306", 10),
  user: process.env.DB_MASTER_USER ?? "root",
  password: process.env.DB_MASTER_PASSWORD ?? "",
  database: process.env.DB_MASTER_NAME ?? DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: HEALTH_CHECK_TIMEOUT,
});

const slave1Pool: Pool = mysql.createPool({
  host: process.env.DB_SLAVE1_HOST ?? "localhost",
  port: parseInt(process.env.DB_SLAVE1_PORT ?? "3307", 10),
  user: process.env.DB_SLAVE1_USER ?? "root",
  password: process.env.DB_SLAVE1_PASSWORD ?? "",
  database: process.env.DB_SLAVE1_NAME ?? DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: HEALTH_CHECK_TIMEOUT,
});

const slave2Pool: Pool = mysql.createPool({
  host: process.env.DB_SLAVE2_HOST ?? "localhost",
  port: parseInt(process.env.DB_SLAVE2_PORT ?? "3308", 10),
  user: process.env.DB_SLAVE2_USER ?? "root",
  password: process.env.DB_SLAVE2_PASSWORD ?? "",
  database: process.env.DB_SLAVE2_NAME ?? DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: HEALTH_CHECK_TIMEOUT,
});

interface NodeInfo {
  name: string;
  pool: Pool;
  node: DbNode;
}

export class DbManager {
  private readonly master: NodeInfo;
  private readonly slaves: NodeInfo[];
  private readonly loadBalancer: DbLoadBalancer;
  private healthTimer: NodeJS.Timeout | undefined = undefined;

  public constructor(private readonly logger: ILoggerService) {
    this.master = {
      name: "master",
      pool: masterPool,
      node: new DbNode(
        "master",
        process.env.DB_MASTER_HOST ?? "localhost",
        parseInt(process.env.DB_MASTER_PORT ?? "3306", 10),
      ),
    };

    this.slaves = [
      {
        name: "slave1",
        pool: slave1Pool,
        node: new DbNode(
          "slave1",
          process.env.DB_SLAVE1_HOST ?? "localhost",
          parseInt(process.env.DB_SLAVE1_PORT ?? "3307", 10),
        ),
      },
      {
        name: "slave2",
        pool: slave2Pool,
        node: new DbNode(
          "slave2",
          process.env.DB_SLAVE2_HOST ?? "localhost",
          parseInt(process.env.DB_SLAVE2_PORT ?? "3308", 10),
        ),
      },
    ];

    this.loadBalancer = new DbLoadBalancer(masterPool);

    this.logger.info(
      "DB",
      `Load balancer initialized with strategy: ${this.loadBalancer.getStrategy()}`,
    );
  }

  private async checkNode(info: NodeInfo): Promise<void> {
    const start = Date.now();
    let conn: PoolConnection | undefined = undefined;

    try {
      conn = await info.pool.getConnection();
      await conn.query("SELECT 1");

      const ms = Date.now() - start;

      info.node.status =
        ms > HEALTH_CHECK_TIMEOUT ? NodeStatus.DEGRADED : NodeStatus.HEALTHY;
    } catch (err) {
      info.node.status = NodeStatus.OFFLINE;
      info.node.failedWrites++;
      this.logger.warn("DB", `Node ${info.name} failed health check`);
    } finally {
      if (conn) conn.release();
      info.node.lastCheck = new Date();
    }
  }

  public async runHealthCheck(): Promise<void> {
    await Promise.all(
      [this.master, ...this.slaves].map((n) => this.checkNode(n)),
    );

    this.logger.info(
      "DB",
      [this.master, ...this.slaves]
        .map((n) => `${n.name}=${n.node.status}`)
        .join(" | "),
    );
  }

  public async init(): Promise<void> {
    await this.runHealthCheck();

    this.healthTimer = setInterval(
      () => void this.runHealthCheck(),
      HEALTH_CHECK_INTERVAL_MS,
    );
  }

  /** All writes (INSERT/UPDATE/DELETE) → Master only */
  public async getWriteConnection(): Promise<{
    conn: PoolConnection;
    nodeName: string;
  } | undefined> {
    if (this.master.node.status === NodeStatus.OFFLINE) {
      this.logger.error("DB", "Master is OFFLINE — write not possible");
      return undefined;
    }

    try {
      const conn = await this.master.pool.getConnection();

      this.master.node.successfulWrites++;

      return {
        conn,
        nodeName: this.master.name,
      };
    } catch (err) {
      this.master.node.status = NodeStatus.OFFLINE;
      this.master.node.failedWrites++;

      this.logger.error("DB", "Failed to connect to master", err instanceof Error ? err : String(err));

      return undefined;
    }
  }

  /** All reads (SELECT) → DbLoadBalancer */
  public async getReadConnection(): Promise<{
    conn: PoolConnection;
    nodeName: string;
  } | undefined> {
    const result = await this.loadBalancer.getReadConnection();

    if (!result) {
      this.logger.error("DB", "No read connection available");
      return undefined;
    }

    this.logger.info("DB", `Read connection selected: ${result.nodeName}`);

    return result;
  }

  public getNodes(): DbNode[] {
    return [this.master.node, ...this.slaves.map((s) => s.node)];
  }

  public stop(): void {
    if (this.healthTimer) clearInterval(this.healthTimer);
  }
}