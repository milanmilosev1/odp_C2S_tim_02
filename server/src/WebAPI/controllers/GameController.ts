import { Request, Response, Router } from "express";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import IGameServices from "../../Domain/services/games/IGameServices";

export default class GameController {
    private readonly router = Router();

    public constructor(private readonly gameService: IGameServices) {
        this.router.get("/", this.getAll.bind(this));
        this.router.get("/:id", this.getById.bind(this));
        this.router.post("/", authenticate, authorize(UserRole.ADMIN), this.create.bind(this));
        this.router.put("/:id", authenticate, authorize(UserRole.ADMIN), this.update.bind(this));
        this.router.delete("/:id", authenticate, authorize(UserRole.ADMIN), this.delete.bind(this));
    }

    private async getAll(req: Request, res: Response): Promise<void> {
        try {
            const games = await this.gameService.getAll(); // Needs to include active tournaments count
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
            if (!game) { res.status(404).json({ success: false, message: "Game not found" }); return; }
            
            res.status(200).json({ success: true, data: game });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async create(req: Request, res: Response): Promise<void> {
        try {
            const game = await this.gameService.add(req.body);
            if (!game) { res.status(400).json({ success: false, message: "Failed to create game" }); return; }
            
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
            
            res.status(200).json({ success: true, message: "Game deleted successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}