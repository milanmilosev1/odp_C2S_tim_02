import { Request, Response, Router } from "express";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import ITournamentService from "../../Domain/services/tournaments/ITournamentService";
import ITournamentRegistrationService from "../../Domain/services/tournamentRegistration/ITournamentRegistrationService";
import { TournamentRegistrationStatus } from "../../Domain/enums/TournamentRegistrationStatus";
import IAuditLogCommands from "../../Domain/repositories/auditLog/IAuditLogCommands";
import CreateAuditLogDto from "../../Domain/DTOs/auditLog/CreateAuditLogDto";
import { JsonValue } from "../../Domain/types/JsonValue";

type RegisterTournamentBody = {
    playerIds?: Array<number | string>;
    substituteUserId?: number | string;
};
export default class TournamentController {
    private readonly router = Router();

    public constructor(
        private readonly tournamentService: ITournamentService,
        private readonly tournamentRegistrationService: ITournamentRegistrationService,
        private readonly auditLogCommands: IAuditLogCommands
    ) {
        this.router.get("/", this.getAll.bind(this));
        this.router.get("/user/:userId/watchlist", authenticate, this.getWatchedTournaments.bind(this));
        this.router.get("/:id", this.getById.bind(this));
        this.router.post("/", authenticate, this.create.bind(this));
        this.router.put("/:id", authenticate, this.update.bind(this));
        this.router.delete("/:id", authenticate, authorize(UserRole.ADMIN), this.delete.bind(this));
        this.router.post("/:tournamentId/register/:teamId", authenticate, this.register.bind(this));
        this.router.delete("/:tournamentId/deregister/:teamId", authenticate, this.deregister.bind(this));
        this.router.patch("/:tournamentId/registrations/:teamId",authenticate,authorize(UserRole.ADMIN),this.confirmRegistration.bind(this));
        this.router.post("/:tournamentId/bracket", authenticate, authorize(UserRole.ADMIN), this.generateBracket.bind(this));
        this.router.post("/:tournamentId/watchlist", authenticate, this.addToWatchlist.bind(this));
        this.router.delete("/:tournamentId/watchlist", authenticate, this.removeFromWatchlist.bind(this));
    }


    private getIpAddress(req: Request): string {
        return req.ip ?? req.socket?.remoteAddress ?? "";
    }

    private async writeAudit(
        req: Request,
        action: string,
        entity: string,
        entityId: number,
        details: JsonValue = {}
    ): Promise<void> {
        await this.auditLogCommands.create(
            new CreateAuditLogDto(
                req.user?.id ?? 0,
                action,
                entity,
                entityId,
                details,
                this.getIpAddress(req)
            )
        );
    }

    private async getAll(req: Request, res: Response): Promise<void> {
        try {
            const tournaments = await this.tournamentService.getAll();
            res.status(200).json({ success: true, data: tournaments });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getById(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id as string, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const tournament = await this.tournamentService.getById(id);
            if (!tournament) { res.status(404).json({ success: false, message: "Tournament not found" }); return; }

            res.status(200).json({ success: true, data: tournament });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async create(req: Request, res: Response): Promise<void> {
        try {
            const payload = req.body?.tournament ?? req.body;
            if (!payload) { res.status(400).json({ success: false, message: "Invalid request data" }); return; }

            const tournament = await this.tournamentService.create(payload);
            if (!tournament || tournament.id === 0) { res.status(400).json({ success: false, message: "Failed to create tournament" }); return; }

            await this.writeAudit(req, "CREATE_TOURNAMENT", "Tournament", tournament.id, { name: tournament.name ?? payload.name ?? "" });
            res.status(201).json({ success: true, data: tournament });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async update(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id as string, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const payload = req.body?.updated ?? req.body;
            if (!payload) { res.status(400).json({ success: false, message: "Invalid request data" }); return; }

            const success = await this.tournamentService.update(id, payload);
            if (!success) { res.status(400).json({ success: false, message: "Failed to update tournament" }); return; }

            await this.writeAudit(req, "UPDATE_TOURNAMENT", "Tournament", id, { name: payload.name ?? "" });
            res.status(200).json({ success: true, message: "Tournament updated successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async delete(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id as string, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const success = await this.tournamentService.delete(id);
            if (!success) { res.status(400).json({ success: false, message: "Failed to delete tournament" }); return; }

            await this.writeAudit(req, "DELETE_TOURNAMENT", "Tournament", id);
            res.status(200).json({ success: true, message: "Tournament deleted successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async register(req: Request, res: Response): Promise<void> {
        try {
            const tournamentId = parseInt(req.params.tournamentId as string, 10);
            const teamId = parseInt(req.params.teamId as string, 10);

            if (isNaN(tournamentId) || isNaN(teamId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const userId = req.user?.id;

            if (!userId) {
                res.status(401).json({ success: false, message: "Unauthorized" });
                return;
            }

            const body = req.body as RegisterTournamentBody;
            const playerIds = Array.isArray(body.playerIds) ? body.playerIds.map(Number) : [];
            const substituteUserId =
                body.substituteUserId === undefined || body.substituteUserId === ""
                    ? undefined
                    : Number(body.substituteUserId);

            const registration = await this.tournamentRegistrationService.registerTeam(
                tournamentId,
                teamId,
                userId,
                playerIds,
                substituteUserId
            );
            
            if (!registration || registration.tournamentId === 0 || registration.teamId === 0) { 
                res.status(400).json({ success: false, message: "Failed to register team" }); 
                return; 
            }

            const auditDetails: JsonValue = substituteUserId === undefined
                ? { teamId, playerIds }
                : { teamId, playerIds, substituteUserId };

            await this.writeAudit(req, "REGISTER_TEAM_FOR_TOURNAMENT", "TournamentRegistration", tournamentId, auditDetails);
            res.status(200).json({ success: true, data: registration, message: "Team registered successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async deregister(req: Request, res: Response): Promise<void> {
        try {
            const tournamentId = parseInt(req.params.tournamentId as string, 10);
            const teamId = parseInt(req.params.teamId as string, 10);

            if (isNaN(tournamentId) || isNaN(teamId)) {
                res.status(400).json({ success: false, message: "Invalid ids" });
                return;
            }

            const userId = req.user?.id;

            if (!userId) {
                res.status(401).json({ success: false, message: "Unauthorized" });
                return;
            }

            const success = await this.tournamentRegistrationService.deregisterTeam(tournamentId, teamId, userId);
            if (!success) { res.status(400).json({ success: false, message: "Failed to deregister team" }); return; }

            await this.writeAudit(req, "DEREGISTER_TEAM_FROM_TOURNAMENT", "TournamentRegistration", tournamentId, { teamId });
            res.status(200).json({ success: true, message: "Team deregistered successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async confirmRegistration(req: Request, res: Response): Promise<void> {
    try {
        const tournamentId = parseInt(req.params.tournamentId as string, 10);
        const teamId = parseInt(req.params.teamId as string, 10);
        const { accepted } = req.body as { accepted?: boolean };

        if (isNaN(tournamentId) || isNaN(teamId) || typeof accepted !== "boolean") {
            res.status(400).json({
                success: false,
                message: "Invalid request data"
            });
            return;
        }

        const status = accepted
            ? TournamentRegistrationStatus.CONFIRMED
            : TournamentRegistrationStatus.DISQUALIFIED;

        const success = await this.tournamentRegistrationService.updateRegistrationStatus(
            tournamentId,
            teamId,
            status
        );

        if (!success) {
            res.status(400).json({
                success: false,
                message: "Failed to update registration status"
            });
            return;
        }

        await this.writeAudit(req, accepted ? "CONFIRM_TOURNAMENT_REGISTRATION" : "REJECT_TOURNAMENT_REGISTRATION", "TournamentRegistration", tournamentId, { teamId, status });

        res.status(200).json({
            success: true,
            message: accepted ? "Registration confirmed" : "Registration rejected"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

    private async generateBracket(req: Request, res: Response): Promise<void> {
        try {
            const tournamentId = parseInt(req.params.tournamentId as string, 10);
            if (isNaN(tournamentId)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const success = await this.tournamentService.generateBracket(tournamentId);
            if (!success) { res.status(400).json({ success: false, message: "Failed to generate bracket" }); return; }

            await this.writeAudit(req, "GENERATE_TOURNAMENT_BRACKET", "Tournament", tournamentId);
            res.status(200).json({ success: true, message: "Bracket generated successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getWatchedTournaments(req: Request, res: Response): Promise<void> {
    try {
        const requestedUserId = parseInt(req.params.userId as string, 10);
        const authenticatedUserId = req.user?.id;

        if (isNaN(requestedUserId)) {
            res.status(400).json({
                success: false,
                message: "Invalid user id"
            });
            return;
        }

        if (!authenticatedUserId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
            return;
        }

        if (requestedUserId !== authenticatedUserId) {
            res.status(403).json({
                success: false,
                message: "Forbidden"
            });
            return;
        }

        const tournaments = await this.tournamentService.getWatchedTournaments(authenticatedUserId);

        res.status(200).json({
            success: true,
            data: tournaments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

    private async addToWatchlist(req: Request, res: Response): Promise<void> {
    try {
        const tournamentId = parseInt(<string>req.params.tournamentId, 10);

        if (isNaN(tournamentId)) {
            res.status(400).json({
                success: false,
                message: "Invalid tournament id"
            });
            return;
        }

        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
            return;
        }

        const success = await this.tournamentService.addToWatchlist(tournamentId, userId);

        if (!success) {
            res.status(400).json({
                success: false,
                message: "Failed to add to watchlist"
            });
            return;
        }

        await this.writeAudit(req, "ADD_TOURNAMENT_TO_WATCHLIST", "UserWatchlist", tournamentId, { userId });

        res.status(200).json({
            success: true,
            message: "Added to watchlist"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

    private async removeFromWatchlist(req: Request, res: Response): Promise<void> {
    try {
        const tournamentId = parseInt(<string>req.params.tournamentId, 10);

        if (isNaN(tournamentId)) {
            res.status(400).json({
                success: false,
                message: "Invalid tournament id"
            });
            return;
        }

        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
            return;
        }

        const success = await this.tournamentService.removeFromWatchlist(tournamentId, userId);

        if (!success) {
            res.status(400).json({
                success: false,
                message: "Failed to remove from watchlist"
            });
            return;
        }

        await this.writeAudit(req, "REMOVE_TOURNAMENT_FROM_WATCHLIST", "UserWatchlist", tournamentId, { userId });

        res.status(200).json({
            success: true,
            message: "Removed from watchlist"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

    public getRouter(): Router {
        return this.router;
    }
}
