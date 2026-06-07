import { Request, Response, Router } from "express";
import IMatchService from "../../Domain/services/matches/IMatchService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import IMatchPlayerService from "../../Domain/services/matchPlayers/IMatchPlayerService";
import CreateMatchPlayerDto from "../../Domain/DTOs/matchPlayer/CreateMatchPlayerDto";
import UpdateMatchPlayerDto from "../../Domain/DTOs/matchPlayer/UpdateMatchPlayerDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { MatchStatus } from "../../Domain/enums/MatchStatus";

export default class MatchController {
    private readonly router = Router();

    public constructor(
        private readonly matchService: IMatchService,
        private readonly matchPlayerService: IMatchPlayerService
    ) {
        this.router.get("/tournament/:tournamentId", this.getByTournamentId.bind(this));
        this.router.post("/tournament/:tournamentId", authenticate, authorize(UserRole.ADMIN), this.createTournamentMatch.bind(this));
        this.router.get("/user/live", authenticate, this.getLiveMatchesForUser.bind(this));
        this.router.get("/:matchId/players", this.getPlayersByMatchId.bind(this));
        this.router.get("/:id", this.getById.bind(this));
        this.router.patch("/:matchId/result", authenticate, authorize(UserRole.ADMIN), this.updateResult.bind(this));
        this.router.patch("/:matchId/schedule", authenticate, authorize(UserRole.ADMIN), this.updateSchedule.bind(this));
        this.router.post("/:matchId/player/:userId", authenticate, authorize(UserRole.USER), this.addPlayer.bind(this));
        this.router.put("/:matchId/player/:userId", authenticate, authorize(UserRole.USER), this.updatePlayerPerformance.bind(this));
        this.router.delete("/:matchId/player/:userId", authenticate, authorize(UserRole.USER), this.removePlayer.bind(this));
    }

    private async getByTournamentId(req: Request, res: Response) : Promise<void>{
        try{
            const id = parseInt(<string>req.params.tournamentId, 10);
            if(isNaN(id)){
                res.status(400).json({ success: false, message: "Invalid id" });
                return;
            }
            const matches = await this.matchService.getMatchesByTournamentId(id);
            res.status(200).json({ success: true, data: matches });
        }
        catch(error){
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

    private async getPlayersByMatchId(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            if (isNaN(matchId)) {
                res.status(400).json({ success: false, message: "Invalid match id" });
                return;
            }
            const players = await this.matchPlayerService.getPlayersByMatchId(matchId);
            res.status(200).json({ success: true, data: players });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async createTournamentMatch(req: Request, res: Response): Promise<void> {
        try {
            const tournamentId = parseInt(<string>req.params.tournamentId, 10);
            const { team1Id, team2Id, round } = req.body;

            if (
                isNaN(tournamentId) ||
                !Number.isInteger(Number(team1Id)) ||
                !Number.isInteger(Number(team2Id)) ||
                !Number.isInteger(Number(round))
            ) {
                res.status(400).json({ success: false, message: "Invalid match data" });
                return;
            }

            const match = await this.matchService.createFromTournament(
                tournamentId,
                Number(team1Id),
                Number(team2Id),
                Number(round),
                MatchStatus.SCHEDULED
            );

            if (!match || match.id === 0) {
                res.status(400).json({ success: false, message: "Failed to create match" });
                return;
            }

            res.status(201).json({ success: true, data: match, message: "Match created successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async updateResult(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const { winnerId, score } = req.body;

            if (isNaN(matchId)) { res.status(400).json({ success: false, message: "Invalid matchId" }); return; }

            const success = await this.matchService.updateResult(matchId, winnerId, score);
            if (!success) { res.status(400).json({ success: false, message: "Failed to update result" }); return; }

            res.status(200).json({ success: true, message: "Result updated successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async updateSchedule(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const { scheduledAt } = req.body;

            if (isNaN(matchId)) {
                res.status(400).json({ success: false, message: "Invalid matchId" });
                return;
            }

            if (!scheduledAt) {
                res.status(400).json({ success: false, message: "scheduledAt is required" });
                return;
            }

            const date = new Date(scheduledAt);
            if (isNaN(date.getTime())) {
                res.status(400).json({ success: false, message: "Invalid date format for scheduledAt" });
                return;
            }

            const success = await this.matchService.updateSchedule(matchId, date);
            if (!success) {
                res.status(400).json({ success: false, message: "Failed to update schedule" });
                return;
            }

            res.status(200).json({ success: true, message: "Match schedule updated successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async addPlayer(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const userId = parseInt(<string>req.params.userId, 10);
            const teamId = Number(req.body?.teamId);
            const { performanceNotes }= req.body;
            const captainId = req.user?.id as number;

            if (isNaN(matchId) || isNaN(userId) || isNaN(teamId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const player = new CreateMatchPlayerDto(matchId, userId, teamId, performanceNotes as string);
            const created = await this.matchPlayerService.addMatchPlayer(player, captainId);
            if (!created || created.matchId === 0) { res.status(400).json({ success: false, message: "Failed to add player" }); return; }

            res.status(200).json({ success: true, data: created, message: "Player added successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async updatePlayerPerformance(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const userId = parseInt(<string>req.params.userId, 10);
            const { notes } = req.body;
            const captainId = req.user?.id as number;

            if (isNaN(matchId) || isNaN(userId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const player = new UpdateMatchPlayerDto(matchId, userId, notes);
            const updated = await this.matchPlayerService.updatePerformanceNotes(player, captainId);
            if (!updated || updated.matchId === 0) { res.status(400).json({ success: false, message: "Failed to update player performance" }); return; }

            res.status(200).json({ success: true, data: updated, message: "Player performance updated" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async removePlayer(req: Request, res: Response): Promise<void> {
        try {
            const matchId = parseInt(<string>req.params.matchId, 10);
            const userId = parseInt(<string>req.params.userId, 10);
            const captainId = req.user?.id as number;

            if (isNaN(matchId) || isNaN(userId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const success = await this.matchPlayerService.removePlayerFromMatch(matchId, userId, captainId);
            if (!success) { res.status(400).json({ success: false, message: "Failed to remove player" }); return; }

            res.status(200).json({ success: true, message: "Player removed successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getLiveMatchesForUser(req: Request, res: Response): Promise<void> {
        try {
            const userId = req.user?.id as number;
            const matches = await this.matchService.getLiveMatchesForUser(userId);
            res.status(200).json({ success: true, data: matches });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}