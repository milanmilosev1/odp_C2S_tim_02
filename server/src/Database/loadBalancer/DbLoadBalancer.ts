import mysql, { Pool, PoolConnection } from "mysql2/promise";
import dotenv from "dotenv";
import { LbStrategy } from "../../Domain/enums/LbStrategy";
import { LB_DEFAULT_STRATEGY } from "../../Domain/constants/Constants";
import IDbLoadBalancer, {
  DbConnectionResult,
  DbNodeInfo,
} from "./IDbLoadBalancer";
import { RoundRobinDbStrategy } from "./strategies/RoundRobinDbStrategy";
import {
  WeightedDbStrategy,
  WeightedDbNodeInfo,
} from "./strategies/WeightedDbStrategy";
import {
  LeastConnectionsDbStrategy,
  TrackedDbNodeInfo,
} from "./strategies/LeastConnectionsDbStrategy";
import { IpHashDbStrategy } from "./strategies/IpHashDbStrategy";

dotenv.config();


function createSlavePool(
  host: string,
  port: number,
  user: string,
  password: string,
  database: string,
): Pool {
  return mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
  });
}


interface InternalNodeInfo extends DbNodeInfo {
  weight: number;           // for WeightedDbStrategy
  activeConnections: number; // for LeastConnectionsDbStrategy
}


export class DbLoadBalancer implements IDbLoadBalancer {
  private readonly strategy: LbStrategy;
  private readonly slaves: InternalNodeInfo[];
  private readonly masterPool: Pool;

  // Strategy instances (stateful — they own round-robin indices etc.)
  private readonly rrStrategy    = new RoundRobinDbStrategy();
  private readonly wrrStrategy   = new WeightedDbStrategy();
  private readonly lcStrategy    = new LeastConnectionsDbStrategy();
  private readonly ipHashStrategy = new IpHashDbStrategy();

  /**
   * @param masterPool  The already-created master Pool (passed in so this
   *                    class does not duplicate the master connection setup
   *                    that already lives in DbConnectionPool.ts).
   * @param clientIpResolver  Optional function that returns the current
   *                          request's client IP for IP_HASH routing.
   *                          Defaults to "0.0.0.0" when not provided.
   */
  public constructor(
  masterPool: Pool,
  private readonly clientIpResolver: () => string = () => "0.0.0.0",
) {
  this.masterPool = masterPool;
  this.strategy = this.parseStrategy();
  this.slaves = this.buildSlaves();

  console.log("[DbLoadBalancer] Active strategy:", this.strategy);
  console.log("[DbLoadBalancer] Slaves:", this.slaves.map(s => s.name));
}


  public getStrategy(): LbStrategy {
    return this.strategy;
  }


  public async getReadConnection(): Promise<DbConnectionResult | undefined> {
    const clientIp = this.clientIpResolver();
    let result: DbConnectionResult | undefined = undefined;

    // ----- Switch on strategy (chosen from env) ----------------------------
    switch (this.strategy) {
      case LbStrategy.WEIGHTED:
        result = await this.wrrStrategy.getConnection(
          this.slaves as WeightedDbNodeInfo[],
        );
        break;

      case LbStrategy.LEAST_CONNECTIONS:
        result = await this.lcStrategy.getConnection(
          this.slaves as TrackedDbNodeInfo[],
        );
        break;

      case LbStrategy.IP_HASH:
        result = await this.ipHashStrategy.getConnection(
          this.slaves,
          clientIp,
        );
        break;

      case LbStrategy.ROUND_ROBIN:
      default:
        result = await this.rrStrategy.getConnection(this.slaves);
        break;
    }

    if (result) {
        console.log(`[DbLoadBalancer] Read connection selected: ${result.nodeName}`);
      return result;
    }

    console.warn("[DbLoadBalancer] All slaves unavailable — falling back to master for read.");

    try {
      const conn: PoolConnection = await this.masterPool.getConnection();
      return { conn, nodeName: "master-fallback" };
    } catch (err) {
      console.error("[DbLoadBalancer] Master fallback also failed:", err instanceof Error ? err : String(err));
      return undefined;
    }
  }
  private parseStrategy(): LbStrategy {
    const raw = (process.env.LB_STRATEGY ?? LB_DEFAULT_STRATEGY).trim();
    const valid = Object.values(LbStrategy) as string[];

    if (valid.includes(raw)) {
      return raw as LbStrategy;
    }

    console.warn(
      `[DbLoadBalancer] Unknown LB_STRATEGY='${raw}'. Using '${LbStrategy.ROUND_ROBIN}'.`,
    );

    return LbStrategy.ROUND_ROBIN;
  }

  
  private buildSlaves(): InternalNodeInfo[] {
    const dbName = process.env.DB_NAME ?? "project_db";

    const defs = [
      {
        hostEnv:     "DB_SLAVE1_HOST",
        portEnv:     "DB_SLAVE1_PORT",
        userEnv:     "DB_SLAVE1_USER",
        passEnv:     "DB_SLAVE1_PASSWORD",
        nameEnv:     "DB_SLAVE1_NAME",
        weightEnv:   "DB_SLAVE1_WEIGHT",          // weight index mirrors .env.example
        defaultPort: 3307,
        slaveLabel:  "slave1",
      },
      {
        hostEnv:     "DB_SLAVE2_HOST",
        portEnv:     "DB_SLAVE2_PORT",
        userEnv:     "DB_SLAVE2_USER",
        passEnv:     "DB_SLAVE2_PASSWORD",
        nameEnv:     "DB_SLAVE2_NAME",
        weightEnv:   "DB_SLAVE2_WEIGHT",
        defaultPort: 3308,
        slaveLabel:  "slave2",
      },
    ];

    return defs.map((d) => {
      const host     = process.env[d.hostEnv]  ?? "localhost";
      const port     = parseInt(process.env[d.portEnv]  ?? String(d.defaultPort), 10);
      const user     = process.env[d.userEnv]  ?? "root";
      const password = process.env[d.passEnv]  ?? "";
      const database = process.env[d.nameEnv]  ?? dbName;
      const weight   = parseInt(process.env[d.weightEnv] ?? "1", 10);

      const pool = createSlavePool(host, port, user, password, database);

      return {
        name:              d.slaveLabel,
        pool,
        weight:            Number.isFinite(weight) ? weight : 1,
        activeConnections: 0,
      };
    });
  }
}
