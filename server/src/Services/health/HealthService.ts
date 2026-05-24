import IHealthService, {
  HealthStatus,
} from "../../Domain/services/health/IHealthService";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../Database/connection/DbConnectionPool";
import { DbNode } from "../../Domain/models/DbNode";
import { ApiNode } from "../../Domain/models/ApiNode";

export default class HealthService implements IHealthService {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  public async checkHealth(): Promise<HealthStatus> {
    return {
      status: "OK",
      timestamp: new Date(),
      message: "API server is running",
    };
  }

  public async checkDatabase(): Promise<DbNode[]> {
    return this.db.getNodes();
  }

  /**
   * API node health pripada load balancer procesu.
   * Ovo ostaje samo ako postojeći interface traži checkApis().
   */
  public async checkApis(): Promise<ApiNode[]> {
    this.logger.debug(
      "Health",
      "API node health is exposed by the load balancer process",
    );

    return [];
  }
}