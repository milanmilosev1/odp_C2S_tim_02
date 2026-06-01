import { Request, Response, Router } from "express";
import IUserService from "../../Domain/services/users/IUserService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import IAuditLogCommands from "../../Domain/repositories/auditLog/IAuditLogCommands";

export class UserController {
  private readonly router = Router();

  public constructor(private readonly userService: IUserService,
    private readonly auditLogCommands: IAuditLogCommands
  ) {
    this.router.get("/users/all",                  authenticate, authorize(UserRole.ADMIN), this.getAll.bind(this));
    this.router.get("/users/:id",              authenticate, this.getById.bind(this));
    this.router.patch("/users/:id",            authenticate, this.updateProfile.bind(this));
    this.router.patch("/users/:id/role",       authenticate, authorize(UserRole.ADMIN), this.updateRole.bind(this));
    this.router.patch("/users/:id/deactivate", authenticate, this.deactivate.bind(this));
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const users = await this.userService.getAll();
    res.status(200).json({ success: true, data: users });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = parseInt(<string>req.params.id, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const user = await this.userService.getById(id);
    if (!user) { res.status(404).json({ success: false, message: "User not found" }); return; }
    res.status(200).json({ success: true, data: user });
  }

  private async updateProfile(req: Request, res: Response): Promise<void> {
        const id = parseInt(String(req.params.id), 10);
        if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

        if (!req.user) { res.status(401).json({ success: false, message: "Unauthorized" }); return; }

        if (id !== req.user.id && req.user.role !== UserRole.ADMIN) {
            res.status(403).json({ success: false, message: "Forbidden: You can only update your own profile." });
            return;
        }

        const { gamerTag, fullName, profilePhoto, currentPassword, password } = req.body as {
            gamerTag?: string;
            fullName?: string;
            profilePhoto?: string;
            currentPassword?: string;
            password?: string;
        };

        const ok = await this.userService.updateProfile(id, { gamerTag, fullName, profilePhoto, currentPassword, password });

        res.status(ok ? 200 : 400).json({
            success: ok,
            message: ok
                ? "Profile successfully updated."
                : "Failed to update profile. Please verify your current password."
        });
    }

  private async updateRole(req: Request, res: Response): Promise<void> {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const { role } = req.body as { role?: string };
    if (!role) { res.status(400).json({ success: false, message: "Invalid role" }); return; }

    const ok = await this.userService.updateRole(id, role);

    res.status(ok ? 200 : 400).json({
      success: ok,
      message: ok ? "User role updated successfully." : "Failed to update user role."
    });
  }

  private async deactivate(req: Request, res: Response): Promise<void> {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const loggedInUser = req.user;
    const loggedInUserId = loggedInUser?.id || (req as Request).user?.id;
    const loggedInUserRole = loggedInUser?.role;

    if (id !== loggedInUserId && loggedInUserRole !== UserRole.ADMIN) {
      res.status(403).json({ success: false, message: "Forbidden: You can only deactivate your own account." });
      return;
    }

    const ok = await this.userService.deactivate(id);
    res.status(ok ? 200 : 500).json({ success: ok, message: ok ? "User deactivated" : "Failed to deactivate user" });
  }

  public getRouter(): Router { return this.router; }
}
