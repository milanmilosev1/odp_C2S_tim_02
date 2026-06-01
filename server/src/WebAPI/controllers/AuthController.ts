import { Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import { IAuthService } from "../../Domain/services/auth/IAuthService";
import { ValidationResult } from "../../Domain/types/ValidationResult";
import { validateLogin } from "../validators/auth/validateLogin";
import { validateRegister } from "../validators/auth/validateRegister";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import IAuditLogCommands from "../../Domain/repositories/auditLog/IAuditLogCommands";
import CreateAuditLogDto from "../../Domain/DTOs/auditLog/CreateAuditLogDto";
import { JsonValue } from "../../Domain/types/JsonValue";

export class AuthController {
  private readonly router = Router();

  public constructor(
    private readonly authService: IAuthService,
    private readonly auditLogCommands: IAuditLogCommands
  ) {
    this.router.post("/auth/login", this.login.bind(this));
    this.router.post("/auth/register", this.register.bind(this));
    this.router.post("/auth/logout", authenticate, this.logout.bind(this));
  }

  private getIpAddress(req: Request): string {
    return req.ip ?? req.socket?.remoteAddress ?? "";
  }

  private async writeAudit(
    req: Request,
    userId: number,
    action: string,
    entity: string,
    entityId: number,
    details: JsonValue = {}
  ): Promise<void> {
    await this.auditLogCommands.create(
      new CreateAuditLogDto(
        userId,
        action,
        entity,
        entityId,
        details,
        this.getIpAddress(req)
      )
    );
  }

  private async login(req: Request, res: Response): Promise<void> {
    const { gamerTag, password } = req.body as { gamerTag?: string; password?: string };
    const v: ValidationResult = validateLogin(gamerTag ?? "", password ?? "");

    if (!v.valid) {
      res.status(400).json({ success: false, message: v.message });
      return;
    }

    const result = await this.authService.login(gamerTag!, password!);

    if (result.id === 0) {
      res.status(401).json({ success: false, message: "Invalid gamerTag or password" });
      return;
    }

    await this.writeAudit(req, result.id, "LOGIN", "User", result.id, {
      gamerTag: result.gamerTag,
      role: result.role
    });

    const token = jwt.sign(
      { id: result.id, gamerTag: result.gamerTag, role: result.role },
      process.env.JWT_SECRET ?? "",
      { expiresIn: "24h" }
    );

    res.status(200).json({ success: true, message: "Login successful", data: token });
  }

  private async register(req: Request, res: Response): Promise<void> {
    const { gamerTag, email, password, role, fullName } = req.body as {
      gamerTag?: string;
      email?: string;
      password?: string;
      role?: string;
      fullName?: string;
    };

    const v: ValidationResult = validateRegister(gamerTag ?? "", email ?? "", password ?? "");

    if (!v.valid) {
      res.status(400).json({ success: false, message: v.message });
      return;
    }

    const result = await this.authService.register(gamerTag!, email!, role ?? "user", password!, fullName!);

    if (result.id === 0) {
      res.status(409).json({ success: false, message: "gamerTag or email already taken" });
      return;
    }

    await this.writeAudit(req, result.id, "REGISTER", "User", result.id, {
      gamerTag: result.gamerTag,
      email: email ?? "",
      role: result.role
    });

    const token = jwt.sign(
      { id: result.id, gamerTag: result.gamerTag, role: result.role },
      process.env.JWT_SECRET ?? "",
      { expiresIn: "24h" }
    );

    res.status(201).json({ success: true, message: "Registration successful", data: token });
  }

  private async logout(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id as number;

      await this.writeAudit(req, userId, "LOGOUT", "User", userId, {
        gamerTag: req.user?.gamerTag ?? "",
        role: req.user?.role ?? ""
      });

      res.status(200).json({ success: true, message: "Logged out successfully" });
    } catch {
      res.status(500).json({ success: false, message: "Logout failed" });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}
