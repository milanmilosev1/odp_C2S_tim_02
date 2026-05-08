import { Request, Response, Router } from "express";
import { IHealthService } from "../../Domain/services/health/IHealthService";

export default class HealthController {
    private readonly router = Router();

    public constructor(private readonly healthService: IHealthService) {
        this.router.get("/", this.healthCheck.bind(this));
        this.router.get("/db", this.checkDatabase.bind(this));
        this.router.get("/apis", this.checkApis.bind(this));
    }

    private async healthCheck(req: Request, res: Response): Promise<void> {
        try {
            const ok = await this.healthService.healthCheck();
            res.status(ok ? 200 : 500).json({ success: ok });
        } catch (error) {
            res.status(500).json({ success: false });
        }
    }

    private async checkDatabase(req: Request, res: Response): Promise<void> {
        try {
            const ok = await this.healthService.checkDatabase();
            res.status(ok ? 200 : 500).json({ success: ok });
        } catch (error) {
            res.status(500).json({ success: false });
        }
    }

    private async checkApis(req: Request, res: Response): Promise<void> {
        try {
            const ok = await this.healthService.checkApis();
            res.status(ok ? 200 : 500).json({ success: ok });
        } catch (error) {
            res.status(500).json({ success: false });
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}