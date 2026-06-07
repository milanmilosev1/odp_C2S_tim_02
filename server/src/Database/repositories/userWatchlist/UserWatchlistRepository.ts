import UserWatchlist from "../../../Domain/models/UserWatchlist";
import IUserWatchlistQueries from "../../../Domain/repositories/userWatchlist/IUserWatchlistQueries";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { RowDataPacket } from "mysql2";

export default class UserWatchlistQueries implements IUserWatchlistQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): UserWatchlist {
        return new UserWatchlist(
            r.userId,
            r.tournamentId,
            new Date(r.addedAt)
        );
    }

    async findByUserId(userId: number): Promise<UserWatchlist[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM userWatchlist
                WHERE userId = ?
                ORDER BY addedAt DESC
                `,
                [userId]
            );

            return rows.map((row) => this.map(row));
        } catch (err) {
            this.logger.error("UserWatchlistQueries", "findByUserId failed", err instanceof Error ? err : String(err));
            return [];
        } finally {
            res.conn.release();
        }
    }

    async findByUserIdAndTournamentId(
        userId: number,
        tournamentId: number
    ): Promise<UserWatchlist> {
        const res = await this.db.getReadConnection();

        if (!res) return new UserWatchlist();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM userWatchlist
                WHERE userId = ?
                  AND tournamentId = ?
                `,
                [userId, tournamentId]
            );

            return rows.length > 0 ? this.map(rows[0]) : new UserWatchlist();
        } catch (err) {
            this.logger.error("UserWatchlistQueries", "findByUserIdAndTournamentId failed", err instanceof Error ? err : String(err));
            return new UserWatchlist();
        } finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<UserWatchlist[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM userWatchlist
                ORDER BY addedAt DESC
                `
            );

            return rows.map((row) => this.map(row));
        } catch (err) {
            this.logger.error("UserWatchlistQueries", "findAll failed", err instanceof Error ? err : String(err));
            return [];
        } finally {
            res.conn.release();
        }
    }
}