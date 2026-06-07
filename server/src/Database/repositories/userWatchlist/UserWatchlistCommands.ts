import UserWatchlist from "../../../Domain/models/UserWatchlist";
import IUserWatchlistCommands from "../../../Domain/repositories/userWatchlist/IUserWatchlistCommands";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { ResultSetHeader } from "mysql2";

export default class UserWatchlistCommands implements IUserWatchlistCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async create(userWatchlist: UserWatchlist): Promise<UserWatchlist> {
        const res = await this.db.getWriteConnection();

        if (!res) return new UserWatchlist();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO userWatchlist (userId, tournamentId, addedAt)
                VALUES (?, ?, ?)
                `,
                [
                    userWatchlist.userId,
                    userWatchlist.tournamentId,
                    userWatchlist.addedAt
                ]
            );

            if (result.affectedRows === 0) {
                return new UserWatchlist();
            }

            return new UserWatchlist(
                userWatchlist.userId,
                userWatchlist.tournamentId,
                userWatchlist.addedAt
            );
        } catch (err) {
            this.logger.error("UserWatchlistCommands", "create failed", err instanceof Error ? err : String(err));
            return new UserWatchlist();
        } finally {
            res.conn.release();
        }
    }

    async delete(userId: number, tournamentId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM userWatchlist
                WHERE userId = ?
                  AND tournamentId = ?
                `,
                [userId, tournamentId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("UserWatchlistCommands", "delete failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }

    async update(userWatchlist: UserWatchlist): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE userWatchlist
                SET addedAt = ?
                WHERE userId = ?
                  AND tournamentId = ?
                `,
                [
                    userWatchlist.addedAt,
                    userWatchlist.userId,
                    userWatchlist.tournamentId
                ]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("UserWatchlistCommands", "update failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }
}