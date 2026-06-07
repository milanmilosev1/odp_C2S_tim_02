import { PoolConnection } from "mysql2/promise";
import { DbNodeInfo, DbConnectionResult } from "../IDbLoadBalancer";

/**
 * Round-Robin strategy: distributes read requests evenly across all
 * available slave nodes in a circular order.
 */
export class RoundRobinDbStrategy {
  private index = 0;

  public async getConnection(
    slaves: DbNodeInfo[],
  ): Promise<DbConnectionResult | undefined> {
    const n = slaves.length;

    for (let i = 0; i < n; i++) {
      const idx = (this.index + i) % n;
      const info = slaves[idx];

      try {
        const conn: PoolConnection = await info.pool.getConnection();
        this.index = (idx + 1) % n;
        return { conn, nodeName: info.name };
      } catch {
        // try next slave
      }
    }

    return undefined;
  }
}
