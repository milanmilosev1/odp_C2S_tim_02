import { Request, Response, Router } from "express";
import IAuditService from "../../Domain/services/audit/IAuditService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export default class AuditController {
    private readonly router = Router();

    public constructor(private readonly auditService: IAuditService) {
        this.router.get("/", authenticate, authorize(UserRole.ADMIN), this.getLogs.bind(this));
    }

    private parsePositiveInt(value: Request["query"][string], fallback: number): number {
        if (typeof value !== "string") return fallback;
        const parsed = parseInt(value, 10);
        return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
    }

    private async getLogs(req: Request, res: Response): Promise<void> {
        try {
            const page = this.parsePositiveInt(req.query.page, 1);
            const pageSize = this.parsePositiveInt(req.query.pageSize, 20);
            const logs = await this.auditService.getAll(page, pageSize);
            res.status(200).json({ success: true, data: logs });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}
