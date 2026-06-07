import IHealthService, {
  ApiHealthStatus,
  HealthStatus,
} from "../../Domain/services/health/IHealthService";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../Database/connection/DbConnectionPool";
import { DbNode } from "../../Domain/models/DbNode";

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


 public async checkApis(): Promise<ApiHealthStatus> {
    const start = Date.now();
    try {
      const healthStatus = await this.checkHealth();
      const latencyMs = Date.now() - start;
      return {
        status: healthStatus.status,
        timestamp: new Date(),
        latencyMs,
        message: healthStatus.message,
      };
    } catch {
      const latencyMs = Date.now() - start;
      this.logger.error("HealthService", "API health check failed");
      return {
        status: "ERROR",
        timestamp: new Date(),
        latencyMs,
        message: "API health check failed",
      };
    }
  }
}
