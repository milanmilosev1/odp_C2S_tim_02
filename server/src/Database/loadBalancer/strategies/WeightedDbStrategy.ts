import { PoolConnection } from "mysql2/promise";
import { DbNodeInfo, DbConnectionResult } from "../IDbLoadBalancer";

export interface WeightedDbNodeInfo extends DbNodeInfo {
  weight: number;
}

/**
 * Weighted Round-Robin strategy: nodes with a higher weight receive
 * proportionally more read connections.
 * Weights are read from environment variables:
 *   DB_SLAVE1_WEIGHT, DB_SLAVE2_WEIGHT, … (default 1).
 */
export class WeightedDbStrategy {
  private index = 0;

  /** Build an expanded pool where each slave appears `weight` times. */
  private expand(slaves: WeightedDbNodeInfo[]): WeightedDbNodeInfo[] {
    const pool: WeightedDbNodeInfo[] = [];

    for (const slave of slaves) {
      const w = Math.max(1, slave.weight);

      for (let i = 0; i < w; i++) {
        pool.push(slave);
      }
    }

    return pool;
  }

  public async getConnection(
    slaves: WeightedDbNodeInfo[],
  ): Promise<DbConnectionResult | undefined> {
    const expanded = this.expand(slaves);
    const n = expanded.length;

    for (let i = 0; i < n; i++) {
      const idx = (this.index + i) % n;
      const info = expanded[idx];

      try {
        const conn: PoolConnection = await info.pool.getConnection();
        this.index = (idx + 1) % n;
        return { conn, nodeName: info.name };
      } catch {
        // try next
      }
    }

    return undefined;
  }
}
