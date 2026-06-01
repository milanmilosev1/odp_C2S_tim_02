import { User } from "../../models/User";
import { UserRole } from "../../enums/UserRole";

export default interface IUserService {
    getAll(): Promise<User[]>;
    getById(id: number): Promise<User>;
    findByGamerTag(gamerTag: string): Promise<User>;
    updateRole(id: number, role: UserRole): Promise<boolean>;
    deactivate(id: number): Promise<boolean>;
    updateProfile(id: number, updatedFields: Partial<User> & { currentPassword?: string; password?: string }): Promise<boolean>;
}