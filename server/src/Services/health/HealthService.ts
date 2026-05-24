import IHealthService, { HealthStatus } from "../../Domain/services/health/IHealthService";
import { ILoggerService }               from "../../Domain/services/logger/ILoggerService";
import { DbManager }                    from "../../Database/connection/DbConnectionPool";
import { DbNode }                       from "../../Domain/models/DbNode";
import { ApiNode }                      from "../../Domain/models/ApiNode";
import ILoadBalancer                    from "../../Domain/services/loadBalancer/ILoadBalancer";


export default class HealthService implements IHealthService {
  public constructor(
    private readonly db:     DbManager,
    private readonly lb:     ILoadBalancer,
    private readonly logger: ILoggerService,
  ) {}

  async checkHealth(): Promise<HealthStatus> {
    return { status: "OK", timestamp: new Date(), message: "Server is running" };
  }

  async checkDatabase(): Promise<DbNode[]> {
    return this.db.getNodes();
  }


  async checkApis(): Promise<ApiNode[]> {
    return this.lb.getNodes();
  }
}
