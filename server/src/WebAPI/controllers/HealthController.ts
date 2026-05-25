import { Request, Response, Router } from "express";
import IHealthService from "../../Domain/services/health/IHealthService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export default class HealthController {
  private readonly router = Router();

  public constructor(private readonly healthService: IHealthService) {
    this.router.get("/", this.healthCheck.bind(this));

    // Endpoint koji load balancer periodično poziva.
    this.router.get("/check", this.healthCheck.bind(this));

    // Endpoint za stanje DB čvorova.
    this.router.get(
      "/db",
      authenticate,
      authorize(UserRole.ADMIN),
      this.checkDatabase.bind(this),
    );

    this.router.get(
      "/api",
      authenticate,
      authorize(UserRole.ADMIN),
      this.checkApis.bind(this),
    );
  }

  private async healthCheck(_req: Request, res: Response): Promise<void> {
    try {
      const status = await this.healthService.checkHealth();

      res.status(200).json({
        success: true,
        data: status,
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Health check failed",
      });
    }
  }

  private async checkDatabase(_req: Request, res: Response): Promise<void> {
    try {
      const nodes = await this.healthService.checkDatabase();

      res.status(200).json({
        success: true,
        data: nodes,
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "DB health check failed",
      });
    }
  }

  private async checkApis(_req: Request, res: Response): Promise<void> {
  try {
    const nodes = await this.healthService.checkApis();

    res.status(200).json({
      success: true,
      data: nodes,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "API health check failed",
    });
  }
}

  public getRouter(): Router {
    return this.router;
  }
}