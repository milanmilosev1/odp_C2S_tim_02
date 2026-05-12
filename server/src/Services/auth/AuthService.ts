import bcrypt from "bcryptjs";
import { IAuthService } from "../../Domain/services/auth/IAuthService";
import { IUserQueries } from "../../Domain/repositories/users/IUserQueries";
import { AuthUserDto } from "../../Domain/DTOs/auth/AuthUserDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { User } from "../../Domain/models/User";
import { IUserCommands } from "../../Domain/repositories/users/IUserCommands";

export class AuthService implements IAuthService {
  private readonly saltRounds = parseInt(process.env.SALT_ROUNDS ?? "10", 10);

  public constructor(
    private readonly userQueries: IUserQueries,
    private readonly userCommands: IUserCommands
  ) {}

  async login(gamerTag: string, password: string): Promise<AuthUserDto> {
    const user = await this.userQueries.findBygamerTag(gamerTag);
    if (user.id === 0 || user.isActive === 0) return new AuthUserDto();
    const match = await bcrypt.compare(password, user.passwordHash).catch(() => false);
    if (!match) return new AuthUserDto();
    return new AuthUserDto(user.id, user.gamerTag, user.role);
  }

  async register(gamerTag: string, email: string, role: string, password: string, fullName: string): Promise<AuthUserDto> {
    const byName = await this.userQueries.findBygamerTag(gamerTag);
    if (byName.id !== 0) return new AuthUserDto();
    const byEmail = await this.userQueries.findByEmail(email);
    if (byEmail.id !== 0) return new AuthUserDto();
    const hash = await bcrypt.hash(password, this.saltRounds).catch(() => "");
    if (!hash) return new AuthUserDto();
    const userRole = role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER;
    const created = await this.userCommands.create(new User(0, gamerTag, fullName, email, userRole, "", hash));
    if (created.id === 0) return new AuthUserDto();
    return new AuthUserDto(created.id, created.gamerTag, created.role, );
  }
}
