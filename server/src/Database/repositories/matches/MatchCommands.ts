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

    private map(r: RowDataPacket): Match {
        return new Match(
            r.id,
            r.tournamentId,
            r.team1Id,
            r.team2Id,
            r.winnerId,
            r.score,
            r.round,
            r.status as MatchStatus,
            r.scheduledAt ? new Date(r.scheduledAt) : null,
            r.playedAt ? new Date(r.playedAt) : null,
            new Date(r.createdAt)
        );
    }

    async create(dto: MatchDto): Promise<Match> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Match();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matches (tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    dto.tournamentId,
                    dto.team1Id,
                    dto.team2Id,
                    dto.winnerId ?? null,
                    dto.score ?? null,
                    dto.round,
                    dto.status,
                    dto.scheduledAt ?? null,
                    dto.playedAt ?? null
                ]
            );

            if (result.insertId === 0) return new Match();

            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE id = ?`,
                [result.insertId]
            );

            return rows.length > 0 ? this.map(rows[0]) : new Match();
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

    async schedule(id: number, scheduledAt: Date): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE matches
                 SET scheduledAt = ?, status = ?
                 WHERE id = ?`,
                [scheduledAt, MatchStatus.SCHEDULED, id]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchCommands", "schedule failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async start(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE matches
                 SET status = ?
                 WHERE id = ?`,
                [MatchStatus.ONGOING, id]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchCommands", "start failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async complete(id: number, winnerId: number, score: string, playedAt?: Date): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE matches
                 SET status = ?,
                     winnerId = ?,
                     score = ?,
                     playedAt = ?
                 WHERE id = ?`,
                [
                    MatchStatus.COMPLETED,
                    winnerId,
                    score,
                    playedAt ?? new Date(),
                    id
                ]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("MatchCommands", "complete failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }
}