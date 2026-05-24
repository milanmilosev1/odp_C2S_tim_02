import { ApiNode } from "../../models/ApiNode";
import { LbStrategy } from "../../enums/LbStrategy";

export interface ProxyResult {
  success: boolean;
  statusCode: number;
  body: unknown;
  nodeUsed: string;
}

export default interface ILoadBalancer {
  selectNode(clientIp?: string): ApiNode | null;
  forward(
    method: string,
    path: string,
    headers: Record<string, string | string[] | undefined>,
    body: unknown,
    clientIp?: string,
  ): Promise<ProxyResult>;

  getNodes(): ApiNode[];
  getStrategy(): LbStrategy;
  setStrategy(strategy: LbStrategy): void;
  init(): void;
  stop(): void;
}
