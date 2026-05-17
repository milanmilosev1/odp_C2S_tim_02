import { ResultSetHeader, RowDataPacket } from "mysql2";
import MatchPlayer from "../../../Domain/models/MatchPlayer";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import IMatchPlayerCommands from "../../../Domain/repositories/matchPlayer/IMatchPlayerCommands";

export default class MatchPlayerCommands implements IMatchPlayerCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): MatchPlayer {
        return new MatchPlayer(
            r.matchId,
            r.userId,
            r.teamId,
            r.performanceNotes
        );
    }

    async create(matchPlayer: MatchPlayer): Promise<MatchPlayer> {
        const res = await this.db.getWriteConnection();

        if (!res) return new MatchPlayer();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matchPlayers (matchId, userId, teamId, performanceNotes)
                 VALUES (?, ?, ?, ?)`,
                [
                    matchPlayer.matchId,
                    matchPlayer.userId,
                    matchPlayer.teamId,
                    matchPlayer.performanceNotes ?? null
                ]
            );

            if (result.affectedRows === 0) return new MatchPlayer();

            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT matchId, userId, teamId, performanceNotes
                 FROM matchPlayers
                 WHERE matchId = ? AND userId = ?`,
                [matchPlayer.matchId, matchPlayer.userId]
            );

            return rows.length > 0 ? this.map(rows[0]) : new MatchPlayer();
        }
        catch (err) {
            this.logger.error("MatchPlayerCommands", "create failed", err);
            return new MatchPlayer();
        }
        finally {
            res.conn.release();
        }
    }

    async update(matchPlayer: MatchPlayer): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE matchPlayers
                 SET teamId = ?, performanceNotes = ?
                 WHERE matchId = ? AND userId = ?`,
                [
                    matchPlayer.teamId,
                    matchPlayer.performanceNotes ?? null,
                    matchPlayer.matchId,
                    matchPlayer.userId
                ]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchPlayerCommands", "update failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async delete(matchId: number, userId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM matchPlayers
                 WHERE matchId = ? AND userId = ?`,
                [matchId, userId]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchPlayerCommands", "delete failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }
}