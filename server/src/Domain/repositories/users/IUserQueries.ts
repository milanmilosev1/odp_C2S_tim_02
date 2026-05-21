import { User } from "../../models/User";

export interface IUserQueries {
    findById(id: number): Promise<User>;
    findByGamerTag(gamerTag: string): Promise<User>;
    findByEmail(email: string): Promise<User>;
    findAll(): Promise<User[]>;
    exists(id: number): Promise<boolean>;
}