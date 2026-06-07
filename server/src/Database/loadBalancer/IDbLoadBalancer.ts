import { Pool, PoolConnection } from "mysql2/promise";
import { LbStrategy } from "../../Domain/enums/LbStrategy";

export interface DbNodeInfo {
  name: string;
  pool: Pool;
}

export interface DbConnectionResult {
  conn: PoolConnection;
  nodeName: string;
}

export default interface IDbLoadBalancer {

  getReadConnection(): Promise<DbConnectionResult | undefined>;

 
  getStrategy(): LbStrategy;
}
