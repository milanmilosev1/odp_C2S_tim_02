import { Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import { IAuthService } from "../../Domain/services/auth/IAuthService";
import { ValidationResult } from "../../Domain/types/ValidationResult";
import { validateLogin } from "../validators/auth/validateLogin";
import { validateRegister } from "../validators/auth/validateRegister";

export class AuthController {
  private readonly router = Router();

  public constructor(private readonly authService: IAuthService) {
    this.router.post("/auth/login", this.login.bind(this));
    this.router.post("/auth/register", this.register.bind(this));
  }

  private async login(req: Request, res: Response): Promise<void> {
    const { gamerTag, password } = req.body as { gamerTag?: string; password?: string };
    const v: ValidationResult = validateLogin(gamerTag ?? "", password ?? "");
    if (!v.valid) { res.status(400).json({ success: false, message: v.message }); return; }
    const result = await this.authService.login(gamerTag!, password!);
    if (result.id === 0) { res.status(401).json({ success: false, message: "Invalid gamerTag or password" }); return; }
    const token = jwt.sign(
      { id: result.id, gamerTag: result.gamerTag, role: result.role },
      process.env.JWT_SECRET ?? "",
      { expiresIn: "24h" }
    );
    res.status(200).json({ success: true, message: "Login successful", data: token });
  }

  private async register(req: Request, res: Response): Promise<void> {
    const { gamerTag, email, password, role, fullName } = req.body as { gamerTag?: string; email?: string; password?: string; role?: string; fullName?: string; };
    const v: ValidationResult = validateRegister(gamerTag ?? "", email ?? "", password ?? "");
    if (!v.valid) { res.status(400).json({ success: false, message: v.message }); return; }
    const result = await this.authService.register(gamerTag!, email!, role ?? "user", password!, fullName!);
    if (result.id === 0) { res.status(409).json({ success: false, message: "gamerTag or email already taken" }); return; }
    const token = jwt.sign(
      { id: result.id, gamerTag: result.gamerTag, role: result.role },
      process.env.JWT_SECRET ?? "",
      { expiresIn: "24h" }
    );
    res.status(201).json({ success: true, message: "Registration successful", data: token });
  }

  public getRouter(): Router { return this.router; }
}
