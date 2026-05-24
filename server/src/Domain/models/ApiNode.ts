import { NodeStatus } from "../enums/NodeStatus";

export class ApiNode {
  public status: NodeStatus        = NodeStatus.OFFLINE;
  public lastCheck: Date           = new Date();
  public activeConnections: number = 0;
  public successfulRequests: number = 0;
  public failedRequests: number    = 0;
  public lastLatencyMs: number     = 0;

  constructor(
    public readonly name: string,
    public readonly host: string,
    public readonly port: number,
    public readonly weight: number = 1,
  ) {}

  public get url(): string {
    return `http://${this.host}:${this.port}`;
  }
}
