import { AuthUserDto } from "../../DTOs/auth/AuthUserDto";

export interface IAuthService {
  login(gamerTag: string, password: string): Promise<AuthUserDto>;
  register(gamerTag: string, email: string, role: string, password: string, fullName: string): Promise<AuthUserDto>;
}
