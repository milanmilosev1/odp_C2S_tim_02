import { Request, Response, Router } from "express";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import IGameServices from "../../Domain/services/games/IGameServices";
import IAuditLogCommands from "../../Domain/repositories/auditLog/IAuditLogCommands";
import CreateAuditLogDto from "../../Domain/DTOs/auditLog/CreateAuditLogDto";

export default class GameController {
    private readonly router = Router();

    public constructor(
        private readonly gameService: IGameServices,
        private readonly auditLogCommands: IAuditLogCommands
    ) {
        this.router.get("/", this.getAll.bind(this));
        this.router.get("/:id", this.getById.bind(this));
        this.router.post("/", authenticate, authorize(UserRole.ADMIN), this.create.bind(this));
        this.router.put("/:id", authenticate, authorize(UserRole.ADMIN), this.update.bind(this));
        this.router.delete("/:id", authenticate, authorize(UserRole.ADMIN), this.delete.bind(this));
    }

    private getIpAddress(req: Request): string | null {
        return req.ip ?? req.socket?.remoteAddress ?? null;
    }

    private async writeAudit(
        req: Request,
        action: string,
        entityId: number | null,
        details: Record<string, unknown> | null = null
    ): Promise<void> {
        await this.auditLogCommands.create(
            new CreateAuditLogDto(
                req.user?.id ?? null,
                action,
                "Game",
                entityId,
                details as JSON | null,
                this.getIpAddress(req)
            )
        );
    }

    private async getAll(req: Request, res: Response): Promise<void> {
        try {
            const games = await this.gameService.getAll();
            res.status(200).json({ success: true, data: games });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getById(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(<string>req.params.id, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
            
            const game = await this.gameService.getById(id);
            if (!game || !game.name) { res.status(404).json({ success: false, message: "Game not found" }); return; }
            
            res.status(200).json({ success: true, data: game });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async create(req: Request, res: Response): Promise<void> {
        try {
            const game = await this.gameService.add(req.body);
            if (!game || game.id === 0) { res.status(400).json({ success: false, message: "Failed to create game" }); return; }
            
            await this.writeAudit(req, "CREATE_GAME", game.id, { name: game.name });
            res.status(201).json({ success: true, data: game });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async update(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(<string>req.params.id, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
            
            const success = await this.gameService.update(id, req.body);
            if (!success) { res.status(400).json({ success: false, message: "Failed to update game" }); return; }
            
            await this.writeAudit(req, "UPDATE_GAME", id, { name: req.body?.name ?? null });
            res.status(200).json({ success: true, message: "Game updated successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async delete(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(<string>req.params.id, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
            
            const success = await this.gameService.delete(id);
            if (!success) { res.status(400).json({ success: false, message: "Failed to delete game, or game has active tournaments" }); return; }
            
            await this.writeAudit(req, "DELETE_GAME", id);
            res.status(200).json({ success: true, message: "Game deleted successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}
