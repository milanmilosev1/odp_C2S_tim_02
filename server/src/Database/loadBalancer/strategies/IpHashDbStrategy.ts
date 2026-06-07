import { PoolConnection } from "mysql2/promise";
import { DbNodeInfo, DbConnectionResult } from "../IDbLoadBalancer";

/**
 * IP-Hash strategy: hashes the client IP to consistently route the same
 * client to the same slave node (session affinity for reads).
 */
export class IpHashDbStrategy {
  /** djb2 hash — same algorithm used by the API load balancer. */
  private hash(ip: string): number {
    let h = 5381;

    for (let i = 0; i < ip.length; i++) {
      h = ((h << 5) + h) ^ ip.charCodeAt(i);
      h = h >>> 0; // keep as unsigned 32-bit
    }

    return h;
  }

  public async getConnection(
    slaves: DbNodeInfo[],
    clientIp: string,
  ): Promise<DbConnectionResult | undefined> {
    if (slaves.length === 0) return undefined;

    const startIdx = this.hash(clientIp) % slaves.length;

    // Try the hashed node first; fall back linearly if it is unavailable.
    for (let i = 0; i < slaves.length; i++) {
      const info = slaves[(startIdx + i) % slaves.length];

      try {
        const conn: PoolConnection = await info.pool.getConnection();
        return { conn, nodeName: info.name };
      } catch {
        // fall back to next
      }
    }

    return undefined;
  }
}
