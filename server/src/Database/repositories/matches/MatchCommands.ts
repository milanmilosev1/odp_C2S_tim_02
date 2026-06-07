import { ResultSetHeader, RowDataPacket } from "mysql2";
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
                    match.winnerId ?? 0,
                    match.score ?? '',
                    match.round,
                    match.status,
                    match.scheduledAt,
                    match.playedAt,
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
            this.logger.error("MatchCommands", "create failed", err instanceof Error ? err : String(err));
            return new Match();
        }
        finally {
            res.conn.release();
        }
    }

    async createFromTournament(tournamentId: number, team1Id: number, team2Id: number, round: number, status: MatchStatus): Promise<Match> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Match();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matches (tournamentId, team1Id, team2Id, round, status)
                 VALUES (?, ?, ?, ?, ?)`,
                [tournamentId, team1Id, team2Id, round, status]
            );

            if (result.insertId === 0) return new Match();

            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE id = ?`,
                [result.insertId]
            );

            return rows.length > 0
                ? new Match(
                    rows[0].id,
                    rows[0].tournamentId,
                    rows[0].team1Id,
                    rows[0].team2Id,
                    rows[0].winnerId ?? 0,
                    rows[0].score ?? "",
                    rows[0].round,
                    rows[0].status as MatchStatus,
                    rows[0].scheduledAt,
                    rows[0].playedAt,
                    new Date(rows[0].createdAt)
                )
                : new Match();
        }
        catch (err) {
            this.logger.error("MatchCommands", "createFromTournament failed", err instanceof Error ? err : String(err));
            return new Match();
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
                    match.winnerId ?? 0,
                    match.score ?? "",
                    match.round,
                    match.status,
                    match.scheduledAt,
                    match.playedAt,
                    match.id
                ]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchCommands", "update failed", err instanceof Error ? err : String(err));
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
            this.logger.error("MatchCommands", "delete failed", err instanceof Error ? err : String(err));
            return false;
        }
        finally {
            res.conn.release();
        }
    }
}
