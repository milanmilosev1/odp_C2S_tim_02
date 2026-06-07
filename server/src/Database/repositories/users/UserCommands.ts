import { ResultSetHeader } from "mysql2";
import { User } from "../../../Domain/models/User";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { IUserCommands } from "../../../Domain/repositories/users/IUserCommands";

export class UserCommands implements IUserCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async create(user: User): Promise<User> {
        const res = await this.db.getWriteConnection();

        if (!res) return new User();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO users
                    (gamerTag, fullName, email, role, passwordHash, profilePhoto)
                VALUES
                    (?, ?, ?, ?, ?, ?)
                `,
                [
                    user.gamerTag,
                    user.fullName,
                    user.email,
                    user.role,
                    user.passwordHash,
                    user.profilePhoto || ""
                ]
            );

            if (result.insertId === 0) {
                return new User();
            }

            return new User(
                result.insertId,
                user.gamerTag,
                user.fullName,
                user.email,
                user.role,
                user.profilePhoto || "",
                user.passwordHash,
                1
            );
        } catch (err) {
            this.logger.error("UserCommands", "create failed", err instanceof Error ? err : String(err));
            return new User();
        } finally {
            res.conn.release();
        }
    }

    async update(user: User): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE users
                SET gamerTag = ?,
                    fullName = ?,
                    email = ?,
                    role = ?,
                    profilePhoto = ?,
                    isActive = ?
                WHERE id = ?
                `,
                [
                    user.gamerTag,
                    user.fullName,
                    user.email,
                    user.role,
                    user.profilePhoto || "",
                    user.isActive,
                    user.id
                ]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("UserCommands", "update failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }

    async deactivate(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE users
                SET isActive = 0
                WHERE id = ?
                `,
                [id]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("UserCommands", "deactivate failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }
}