import { Request, Response, Router } from "express";
import ITeamService from "../../Domain/services/teams/ITeamService";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export default class TeamController {
    private readonly router = Router();

    public constructor(private readonly teamService: ITeamService) {
        this.router.get("/", this.getAll.bind(this));
        this.router.get("/:id", this.getById.bind(this));
        // this.router.post("/", authenticate, this.create.bind(this));
        // this.router.put("/:id", authenticate, this.update.bind(this));
        // this.router.delete("/:id", authenticate, this.delete.bind(this));
        // this.router.post("/:teamId/invite/:userId", authenticate, this.invite.bind(this));
        // this.router.put("/:teamId/respond", authenticate, this.respond.bind(this));
        // this.router.put("/:teamId/member/:userId/role", authenticate, authorize(UserRole.ADMIN), this.changeMemberRole.bind(this));
        // this.router.delete("/:teamId/member/:userId", authenticate, this.removeMember.bind(this));    
    }

    private async getAll(req: Request, res: Response): Promise<void> {
        try {
            const teams = await this.teamService.getAll();
            res.status(200).json({ success: true, data: teams });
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

    //TODO: FIX TEAM SERVICE AND CONTROLLERS
    // private async create(req: Request, res: Response): Promise<void> {
    //     try {
    //         const team = await this.teamService.create(req.body);
    //         if (!team) { res.status(400).json({ success: false, message: "Failed to create team" }); return; }

    //         res.status(201).json({ success: true, data: team });
    //     } catch (error) {
    //         res.status(500).json({ success: false, message: "Internal server error" });
    //     }
    // }

    // private async update(req: Request, res: Response): Promise<void> {
    //     try {
    //         const id = parseInt(<string>req.params.id, 10);
    //         if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    //         const success = await this.teamService.update(id, req.body);
    //         if (!success) { res.status(400).json({ success: false, message: "Failed to update team" }); return; }

    //         res.status(200).json({ success: true, message: "Team updated successfully" });
    //     } catch (error) {
    //         res.status(500).json({ success: false, message: "Internal server error" });
    //     }
    // }

    // private async delete(req: Request, res: Response): Promise<void> {
    //     try {
    //         const id = parseInt(<string>req.params.id, 10);
    //         if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    //         const success = await this.teamService.delete(id);
    //         if (!success) { res.status(400).json({ success: false, message: "Failed to delete team" }); return; }

    //         res.status(200).json({ success: true, message: "Team deleted successfully" });
    //     } catch (error) {
    //         res.status(500).json({ success: false, message: "Internal server error" });
    //     }
    // }

    // private async invite(req: Request, res: Response): Promise<void> {
    //     try {
    //         const teamId = parseInt(<string>req.params.teamId, 10);
    //         const userId = parseInt(<string>req.params.userId, 10);

    //         if (isNaN(teamId) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid Ids" }); return; }

    //         const success = await this.teamService.invite(teamId, userId);
    //         if (!success) { res.status(400).json({ success: false, message: "Failed to invite user" }); return; }

    //         res.status(200).json({ success: true, message: "User invited successfully" });
    //     } catch (error) {
    //         res.status(500).json({ success: false, message: "Internal server error" });
    //     }
    // }

    // private async respond(req: Request, res: Response): Promise<void> {
    //     try {
    //         const teamId = parseInt(<string>req.params.teamId, 10);
    //         const { accepted } = req.body;

    //         if (isNaN(teamId) || typeof accepted !== "boolean") { res.status(400).json({ success: false, message: "Invalid request data" }); return; }

    //         const success = await this.teamService.respond(teamId, accepted);
    //         if (!success) { res.status(400).json({ success: false, message: "Failed to respond" }); return; }

    //         res.status(200).json({ success: true, message: "Response successful" });
    //     } catch (error) {
    //         res.status(500).json({ success: false, message: "Internal server error" });
    //     }
    // }

    // private async changeMemberRole(req: Request, res: Response): Promise<void> {
    //     try {
    //         const teamId = parseInt(<string>req.params.teamId, 10);
    //         const userId = parseInt(<string>req.params.userId, 10);
    //         const { role } = req.body;

    //         if (isNaN(teamId) || isNaN(userId) || !role) { res.status(400).json({ success: false, message: "Invalid request data" }); return; }

    //         const success = await this.teamService.changeMemberRole(teamId, userId, role);
    //         if (!success) { res.status(400).json({ success: false, message: "Failed to change role" }); return; }

    //         res.status(200).json({ success: true, message: "Role changed successfully" });
    //     } catch (error) {
    //         res.status(500).json({ success: false, message: "Internal server error" });
    //     }
    // }

    // private async removeMember(req: Request, res: Response): Promise<void> {
    //     try {
    //         const teamId = parseInt(<string>req.params.teamId, 10);
    //         const userId = parseInt(<string>req.params.userId, 10);

    //         if (isNaN(teamId) || isNaN(userId)) { res.status(400).json({ success: false, message: "Invalid ids" }); return; }

    //         const success = await this.teamService.removeMember(teamId, userId);
    //         if (!success) { res.status(400).json({ success: false, message: "Failed to remove member" }); return; }

    //         res.status(200).json({ success: true, message: "Member removed successfully" });
    //     } catch (error) {
    //         res.status(500).json({ success: false, message: "Internal server error" });
    //     }
    // }

    public getRouter(): Router {
        return this.router;
    }
}