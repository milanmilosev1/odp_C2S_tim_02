import type { AuthResponse } from "../../types/auth/AuthResponse";

export interface IAuthAPIService {
  login(gamerTag: string, password: string): Promise<AuthResponse>;
  register(gamerTag: string, email: string, password: string, role: string, fullName?: string): Promise<AuthResponse>;
}
