import { Request, Response, Router } from "express";
import ITeamService from "../../Domain/services/teams/ITeamService";
import ITeamMemberService from "../../Domain/services/teamMember/ITeamMemberService";
import ITeamInvitationService from "../../Domain/services/teamInvitation/ITeamInvitationService";
import IUserService from "../../Domain/services/users/IUserService";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export default class TeamController {
    private readonly router = Router();

    public constructor(
        private readonly teamService: ITeamService,
        private readonly teamMemberService: ITeamMemberService,
        private readonly teamInvitationService: ITeamInvitationService,
        private readonly userService: IUserService
    ) {
        this.router.get("/", this.getAll.bind(this));
        this.router.get("/me", authenticate, this.getMyTeams.bind(this));
        this.router.get("/invitations", authenticate, this.getMyInvitations.bind(this));
        this.router.get("/:id/can-invite", authenticate, this.canInvite.bind(this));
        this.router.get("/:id", this.getById.bind(this));
        this.router.post("/", authenticate, this.create.bind(this));
        this.router.put("/:id", authenticate, this.update.bind(this));
        this.router.delete("/:id", authenticate, this.delete.bind(this));
        
        // Team member and invitation endpoints
        this.router.post("/:teamId/invite", authenticate, this.invite.bind(this));
        this.router.put("/:teamId/respond", authenticate, this.respond.bind(this));
        this.router.put("/:teamId/transfer-captain", authenticate, this.transferCaptaincy.bind(this));
        this.router.put("/:teamId/member/:userId/role", authenticate, authorize(UserRole.ADMIN), this.changeMemberRole.bind(this));
        this.router.delete("/:teamId/member/:userId", authenticate, this.removeMember.bind(this));    
    }

    private async getAll(req: Request, res: Response): Promise<void> {
        try {
            const teams = await this.teamService.getAll();
            res.status(200).json({ success: true, data: teams });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getMyTeams(req: Request, res: Response): Promise<void> {
        try {
            const userId = req.user?.id;

            if (!userId) {
                res.status(401).json({ success: false, message: "Unauthorized" });
                return;
            }

            const teams = await this.teamService.getMyTeams(userId);
            res.status(200).json({ success: true, data: teams });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getMyInvitations(req: Request, res: Response): Promise<void> {
        try {
            const userId = req.user?.id;

            if (!userId) {
                res.status(401).json({ success: false, message: "Unauthorized" });
                return;
            }

            const invitations = await this.teamInvitationService.getPendingInvitations(userId);
            res.status(200).json({ success: true, data: invitations });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async getById(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(<string>req.params.id, 10);
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const team = await this.teamService.getById(id);
            if (!team) { res.status(404).json({ success: false, message: "Team not found" }); return; }

            res.status(200).json({ success: true, data: team });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async canInvite(req: Request, res: Response): Promise<void> {
        try {
            const teamId = parseInt(<string>req.params.id, 10);
            const userId = req.user?.id;

            if (isNaN(teamId) || !userId) {
                res.status(400).json({ success: false, message: "Invalid request data" });
                return;
            }

            const canInvite = await this.teamService.canInvite(teamId, userId);
            res.status(200).json({ success: true, data: canInvite });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async create(req: Request, res: Response): Promise<void> {
        try {
            const teamDto = req.body.teamDto;
            teamDto.captainId = req.user?.id;
            const team = await this.teamService.create(teamDto, teamDto.captainId);
            if (!team || team.id === 0) { res.status(400).json({ success: false, message: "Failed to create team" }); return; }

            res.status(201).json({ success: true, data: team });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async update(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(<string>req.params.id, 10);
            const userId = req.user?.id as number;
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const success = await this.teamService.update(id, req.body, userId);
            if (!success) { res.status(400).json({ success: false, message: "Failed to update team" }); return; }

            res.status(200).json({ success: true, message: "Team updated successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async delete(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(<string>req.params.id, 10);
            const userId = req.user?.id as number;
            if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

            const result = await this.teamService.delete(id, userId);
            if (!result.success) {
                res.status(result.statusCode).json({ success: false, message: result.message });
                return;
            }

            res.status(result.statusCode).json({ success: true, message: result.message });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async invite(req: Request, res: Response): Promise<void> {
        try {
            const teamId = parseInt(<string>req.params.teamId, 10);
            const gamerTag = String(req.body?.gamerTag ?? "").trim();
            const captainId = req.user?.id as number;
            
            if (isNaN(teamId) || !captainId || !gamerTag) {
                res.status(400).json({ success: false, message: "Invalid invitation data" });
                return;
            }

            const invitee = await this.userService.findByGamerTag(gamerTag);
            
            if (!invitee || invitee.id === 0) {
                res.status(404).json({ success: false, message: `User '${gamerTag}' not found` });
                return;
            }

            const success = await this.teamInvitationService.sendInvite(invitee.id, captainId, teamId);
            if (!success || success.id === 0) {
                res.status(400).json({ success: false, message: `Failed to invite '${gamerTag}'` });
                return;
            }

            res.status(200).json({ success: true, data: success, message: `Invitation sent to ${gamerTag}` });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async respond(req: Request, res: Response): Promise<void> {
        try {
            const teamId = parseInt(<string>req.params.teamId, 10);
            const userId = req.user?.id;
            const response = req.body?.response ?? req.body?.accept;

            if (isNaN(teamId) || typeof response !== "boolean" || !userId) { res.status(400).json({ success: false, message: "Invalid request data" }); return; }

            const success = await this.teamInvitationService.respondToInvitation(userId, teamId, response);
            if (!success) { res.status(400).json({ success: false, message: "Failed to respond" }); return; }

            res.status(200).json({ success: true, message: "Response successful" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }


    private async transferCaptaincy(req: Request, res: Response): Promise<void> {
        try {
            const teamId = parseInt(<string>req.params.teamId, 10);
            const currentCaptainId = req.user?.id;
            const newCaptainId = Number(req.body?.newCaptainId);

            if (isNaN(teamId) || !currentCaptainId || !Number.isInteger(newCaptainId) || newCaptainId <= 0) {
                res.status(400).json({ success: false, message: "Invalid captain transfer data" });
                return;
            }

            const success = await this.teamMemberService.promoteToCaptain(teamId, currentCaptainId, newCaptainId);
            if (!success) {
                res.status(400).json({ success: false, message: "Only the current captain can transfer captaincy to an existing team member." });
                return;
            }

            res.status(200).json({ success: true, message: "Captaincy transferred successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }
    private async changeMemberRole(req: Request, res: Response): Promise<void> {
        try {
            const teamId = parseInt(<string>req.params.teamId, 10);
            const userId = parseInt(<string>req.params.userId, 10);
            const { role } = req.body;

            if (isNaN(teamId) || isNaN(userId) || !role) { res.status(400).json({ success: false, message: "Invalid request data" }); return; }

            let success = false;
            if (role === "CAPTAIN") {
                const captainId = req.user?.id;
                if (!captainId) {
                    res.status(401).json({ success: false, message: "Unauthorized" });
                    return;
                }
                success = await this.teamMemberService.promoteToCaptain(teamId, captainId, userId);
            }
            if (!success) { res.status(400).json({ success: false, message: "Failed to change role" }); return; }

            res.status(200).json({ success: true, message: "Role changed successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    private async removeMember(req: Request, res: Response): Promise<void> {
        try {
            const teamId = parseInt(<string>req.params.teamId, 10);
            const userId = parseInt(<string>req.params.userId, 10);
            const captainId = req.user?.id as number;

            if (isNaN(teamId) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid ids" }); return; }

            const success = await this.teamMemberService.deleteMember(teamId, captainId, userId);
            if (!success) { res.status(400).json({ success: false, message: "Failed to remove member" }); return; }

            res.status(200).json({ success: true, message: "Member removed successfully" });
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}




