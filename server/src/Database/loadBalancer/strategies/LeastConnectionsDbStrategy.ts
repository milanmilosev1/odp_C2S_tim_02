import { PoolConnection } from "mysql2/promise";
import { DbNodeInfo, DbConnectionResult } from "../IDbLoadBalancer";

export interface TrackedDbNodeInfo extends DbNodeInfo {
  activeConnections: number;
}

/**
 * Least-Connections strategy: always picks the slave with the fewest
 * currently active connections, spreading load to the least-busy node.
 */
export class LeastConnectionsDbStrategy {
  public async getConnection(
    slaves: TrackedDbNodeInfo[],
  ): Promise<DbConnectionResult | undefined> {
    // Sort by active connections ascending; try each in order until one succeeds.
    const sorted = [...slaves].sort(
      (a, b) => a.activeConnections - b.activeConnections,
    );

    for (const info of sorted) {
      try {
        info.activeConnections++;
        const conn: PoolConnection = await info.pool.getConnection();

        // Wrap release so we decrement the counter automatically.
        const originalRelease = conn.release.bind(conn);
        conn.release = () => {
          info.activeConnections = Math.max(0, info.activeConnections - 1);
          originalRelease();
        };

        return { conn, nodeName: info.name };
      } catch {
        info.activeConnections = Math.max(0, info.activeConnections - 1);
        // try next
      }
    }

    return undefined;
  }
}
