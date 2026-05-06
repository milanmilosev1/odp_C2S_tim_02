import { IUserService } from "../../Domain/services/users/IUserService";
import { IUserQueries } from "../../Domain/repositories/users/IUserQueries";
import { UserDto } from "../../Domain/DTOs/users/UserDto";
import { IUserCommands } from "../../Domain/repositories/users/IUserCommands";

export class UserService implements IUserService {
  public constructor(
    private readonly userRepo: IUserQueries,
    private readonly userCommands: IUserCommands
  ) {}

  async getAll(): Promise<UserDto[]> {
    const users = await this.userRepo.findAll();
    return users.map((u) => new UserDto(u.id, u.username, u.email, u.role, u.isActive));
  }

  async getById(id: number): Promise<UserDto | null> {
    const u = await this.userRepo.findById(id);
    if (u.id === 0) return null;
    return new UserDto(u.id, u.username, u.email, u.role, u.isActive);
  }

  async deactivate(id: number): Promise<boolean> {
    return this.userCommands.deactivate(id);
  }
}
