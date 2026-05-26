import bcrypt from "bcryptjs";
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

    async getAll(): Promise<User[]> {
        const users = await this.userQueries.findAll();
        return users.map((user) => this.removeSensitiveData(user));
    }

    async getById(id: number): Promise<User> {
        if (!this.isValidId(id)) return new User();

        const user = await this.userQueries.findById(id);
        if (!this.exists(user)) return new User();

        return this.removeSensitiveData(user);
    }

    async updateProfile(
        id: number,
        updatedFields: Partial<User> & { currentPassword?: string; password?: string }
    ): Promise<boolean> {
        if (!this.isValidId(id)) return false;
    async findByGamerTag(gamerTag: string): Promise<User> {
        const normalizedGamerTag = gamerTag.trim();

        if (normalizedGamerTag.length < 3) {
            return new User();
        }

        const user = await this.userQueries.findByGamerTag(normalizedGamerTag);

        if (!this.exists(user)) {
            return new User();
        }

        return user;
    }

    async updateRole(id: number, role: UserRole): Promise<boolean> {
        if (!this.isValidId(id) || !this.isValidRole(role)) {
            return false;
        }

        const existingUser = await this.userQueries.findById(id);
        if (!this.exists(existingUser)) return false;

        // Ako korisnik želi da promeni lozinku
        if (updatedFields.password) {
            if (!updatedFields.currentPassword) {
                this.logger.error("UserService", "updateProfile failed", "Current password not provided.");
                return false;
            }

            const isMatch = await bcrypt.compare(updatedFields.currentPassword, existingUser.passwordHash);
            if (!isMatch) {
                this.logger.error("UserService", "updateProfile failed", `Wrong current password for user ${id}.`);
                return false;
            }

            existingUser.passwordHash = await bcrypt.hash(updatedFields.password, 10);
        }

        existingUser.gamerTag     = updatedFields.gamerTag     ?? existingUser.gamerTag;
        existingUser.fullName     = updatedFields.fullName     ?? existingUser.fullName;
        existingUser.profilePhoto = updatedFields.profilePhoto ?? existingUser.profilePhoto;

        const updated = await this.userCommands.update(existingUser);

        if (!updated) {
            this.logger.error("UserService", "updateProfile failed",
                `Profile update failed for user ${id}.`
            );
        }

        return updated;
    }

    async updateRole(id: number, role: UserRole): Promise<boolean> {
        if (!this.isValidId(id) || !this.isValidRole(role)) return false;

        const existingUser = await this.userQueries.findById(id);
        if (!this.exists(existingUser)) return false;

        existingUser.role = role;

        const updated = await this.userCommands.update(existingUser);

        if (!updated) {
            this.logger.error("UserService", "updateRole failed", `Role was not updated for user ${id}`);
        }

        return updated;
    }

    async deactivate(id: number): Promise<boolean> {
        if (!this.isValidId(id)) return false;

        const userExists = await this.userQueries.exists(id);
        if (!userExists) return false;

        const deactivated = await this.userCommands.deactivate(id);

        if (!deactivated) {
            this.logger.error("UserService", "deactivate failed", `User ${id} was not deactivated`);
        }

        return deactivated;
    }

    private exists(user: User): boolean {
        return user && user.id > 0;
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