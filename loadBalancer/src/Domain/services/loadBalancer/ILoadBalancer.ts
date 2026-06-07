import { ApiNode } from "../../models/ApiNode";
import { LbStrategy } from "../../enums/LbStrategy";
import { JsonValue } from "../../types/JsonValue";

export interface ProxyResult {
  success: boolean;
  statusCode: number;
  body: JsonValue | undefined;
  nodeUsed: string;
}

export default interface ILoadBalancer {
  selectNode(clientIp?: string): ApiNode;
  forward(
    method: string,
    path: string,
    headers: Record<string, string | string[] | undefined>,
    body: JsonValue | undefined,
    clientIp?: string,
  ): Promise<ProxyResult>;

  getNodes(): ApiNode[];
  getStrategy(): LbStrategy;
  setStrategy(strategy: LbStrategy): void;
  init(): void;
  stop(): void;
}
