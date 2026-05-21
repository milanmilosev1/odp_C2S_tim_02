import { ResultSetHeader, RowDataPacket } from "mysql2";
import MatchDto from "../../../Domain/DTOs/match/MatchDto";
import { MatchStatus } from "../../../Domain/enums/MatchStatus";
import Match from "../../../Domain/models/Match";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import IMatchCommands from "../../../Domain/repositories/match/IMatchCommands";

export default class MatchCommands implements IMatchCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async create(match: Match): Promise<Match> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Match();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matches (tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    match.tournamentId,
                    match.team1Id,
                    match.team2Id,
                    match.winnerId ?? null,
                    match.score ?? null,
                    match.round,
                    match.status,
                    match.scheduledAt ?? null,
                    match.playedAt ?? null,
                ]
            );

            if (result.insertId === 0) return new Match();

            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE id = ?`,
                [result.insertId]
            );

            return rows.length > 0 ? match : new Match();
        }
        catch (err) {
            this.logger.error("MatchCommands", "create failed", err);
            return new Match();
        }
        finally {
            res.conn.release();
        }
    }

    async createFromTournament(tournamentId: number, team1Id: number, team2Id: number, round: number, status: MatchStatus): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matches (tournamentId, team1Id, team2Id, round, status)
                 VALUES (?, ?, ?, ?, ?)`,
                [tournamentId, team1Id, team2Id, round, status]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchCommands", "createFromTournament failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async update(match: Match): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE matches
                 SET tournamentId = ?,
                     team1Id = ?,
                     team2Id = ?,
                     winnerId = ?,
                     score = ?,
                     round = ?,
                     status = ?,
                     scheduledAt = ?,
                     playedAt = ?
                 WHERE id = ?`,
                [
                    match.tournamentId,
                    match.team1Id,
                    match.team2Id,
                    match.winnerId ?? null,
                    match.score ?? null,
                    match.round,
                    match.status,
                    match.scheduledAt ?? null,
                    match.playedAt ?? null,
                    match.id
                ]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchCommands", "update failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async delete(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM matches WHERE id = ?`,
                [id]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchCommands", "delete failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }
}