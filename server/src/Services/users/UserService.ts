import { User } from "../../Domain/models/User";
import { UserRole } from "../../Domain/enums/UserRole";
import IUserService from "../../Domain/services/users/IUserService";
import { IUserQueries } from "../../Domain/repositories/users/IUserQueries";
import { IUserCommands } from "../../Domain/repositories/users/IUserCommands";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";

export default class UserService implements IUserService {
    public constructor(
        private readonly userQueries: IUserQueries,
        private readonly userCommands: IUserCommands,
        private readonly logger: ILoggerService
    ) {}
    deactivate(id: number): Promise<boolean> {
        throw new Error("Method not implemented.");
    }

    async getAll(): Promise<User[]> {
        const users = await this.userQueries.findAll();

        return users.map((user) => this.removeSensitiveData(user));
    }

    async getById(id: number): Promise<User> {
        if (!this.isValidId(id)) {
            return new User();
        }

        const user = await this.userQueries.findById(id);

        if (!this.exists(user)) {
            return new User();
        }

        return this.removeSensitiveData(user);
    }

    async updateRole(id: number, role: UserRole): Promise<boolean> {
        if (!this.isValidId(id) || !this.isValidRole(role)) {
            return false;
        }

        const existingUser = await this.userQueries.findById(id);

        if (!this.exists(existingUser)) {
            return false;
        }

        const userForUpdate = new User(
            existingUser.id,
            existingUser.gamerTag,
            existingUser.fullName,
            existingUser.email,
            role,
            existingUser.profilePhoto,
            existingUser.passwordHash,
            existingUser.isActive,
            existingUser.createdAt
        );

        const updated = await this.userCommands.update(userForUpdate);

        if (!updated) {
            this.logger.error("UserService", "updateRole failed", `Role was not updated for user ${id}`);
        }

        return updated;
    }


    private exists(user: User): boolean {
        return user.id > 0;
    }

    private isValidId(id: number): boolean {
        return Number.isInteger(id) && id > 0;
    }

    private isValidRole(role: UserRole): boolean {
        return Object.values(UserRole).includes(role);
    }

    private removeSensitiveData(user: User): User {
        return new User(
            user.id,
            user.gamerTag,
            user.fullName,
            user.email,
            user.role,
            user.profilePhoto,
            "",
            user.isActive,
            user.createdAt
        );
    }
}