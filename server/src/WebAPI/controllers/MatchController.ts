import { Request, Response, Router } from "express";
import { IMatchService } from "../../Domain/services/matches/IMatchService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";

export default class MatchController {
    private readonly router = Router();

    public constructor(private readonly matchService: IMatchService) {
        this.router.get("/", this.getAll.bind(this));
        this.router.get("/:id", this.getById.bind(this));
        this.router.put("/:matchId/result", authenticate, this.updateResult.bind(this));
        this.router.post("/:matchId/player/:userId", authenticate, this.addPlayer.bind(this));
        this.router.put("/:matchId/player/:userId", authenticate, this.updatePlayerPerformance.bind(this));
        this.router.delete("/:matchId/player/:userId", authenticate, this.removePlayer.bind(this));
    }

   private async getAll(req: Request, res: Response): Promise<void> {
        try {
            const matches = await this.matchService.getAll();
            res.status(200).json({ success: true, data: matches });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getById(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(<string>req.params.id, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const match = await this.matchService.getById(id);
            if (!match) { res.status(404).json({ success: false, message: "Match not found" }); return; }

            res.status(200).json({ success: true, data: match });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async updateResult(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const result = req.body;

            if (isNaN(matchId)) { res.status(400).json({ success: false, message: "Invalid matchId" }); return; }

            const success = await this.matchService.updateResult(matchId, result);
            if (!success) { res.status(400).json({ success: false, message: "Failed to update result" }); return; }

            res.status(200).json({ success: true, message: "Result updated successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async addPlayer(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const userId = parseInt(<string>req.params.userId, 10);

            if (isNaN(matchId) || isNaN(userId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const success = await this.matchService.addPlayer(matchId, userId);
            if (!success) { res.status(400).json({ success: false, message: "Failed to add player" }); return; }

            res.status(200).json({ success: true, message: "Player added successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async updatePlayerPerformance(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const userId = parseInt(<string>req.params.userId, 10);
            const { notes } = req.body;

            if (isNaN(matchId) || isNaN(userId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const success = await this.matchService.updatePlayerPerformance(matchId, userId, notes);
            if (!success) { res.status(400).json({ success: false, message: "Failed to update player performance" }); return; }

            res.status(200).json({ success: true, message: "Player performance updated" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async removePlayer(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const userId = parseInt(<string>req.params.userId, 10);

            if (isNaN(matchId) || isNaN(userId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const success = await this.matchService.removePlayer(matchId, userId);
            if (!success) { res.status(400).json({ success: false, message: "Failed to remove player" }); return; }

            res.status(200).json({ success: true, message: "Player removed successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}