import IMatchQueries from "../../../Domain/repositories/match/IMatchQueries";
import { RowDataPacket } from "mysql2";
import { MatchStatus } from "../../../Domain/enums/MatchStatus";
import Match from "../../../Domain/models/Match";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export default class MatchQueries implements IMatchQueries {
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
        r.winnerId ?? 0,
        r.score ?? "",
        r.round,
        r.status as MatchStatus,
        r.scheduledAt,
        r.playedAt,
        new Date(r.createdAt)
    );
}

    async findById(id: number): Promise<Match> {
        const res = await this.db.getReadConnection();

        if (!res) return new Match();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE id = ?`,
                [id]
            );

            return rows.length > 0 ? this.map(rows[0]) : new Match();
        }
        catch (err) {
            this.logger.error("MatchQueries", "findById failed", err instanceof Error ? err : String(err));
            return new Match();
        }
        finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<Match[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 ORDER BY id ASC`
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchQueries", "findAll failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByTournamentId(tournamentId: number): Promise<Match[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE tournamentId = ?
                 ORDER BY round ASC, id ASC`,
                [tournamentId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchQueries", "findByTournamentId failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByTournamentAndRound(tournamentId: number, round: number): Promise<Match[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE tournamentId = ? AND round = ?
                 ORDER BY id ASC`,
                [tournamentId, round]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchQueries", "findByTournamentAndRound failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByTeamId(teamId: number): Promise<Match[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE team1Id = ? OR team2Id = ?
                 ORDER BY id ASC`,
                [teamId, teamId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchQueries", "findByTeamId failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByStatus(status: MatchStatus): Promise<Match[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, tournamentId, team1Id, team2Id, winnerId, score, round, status, scheduledAt, playedAt, createdAt
                 FROM matches
                 WHERE status = ?
                 ORDER BY id ASC`,
                [status]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchQueries", "findByStatus failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }
    
    async findLiveMatchesByUserId(userId: number): Promise<Match[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];
    try {
        const [rows] = await res.conn.execute<RowDataPacket[]>(
            `SELECT DISTINCT m.id, m.tournamentId, m.team1Id, m.team2Id, m.winnerId, 
                    m.score, m.round, m.status, m.scheduledAt, m.playedAt, m.createdAt
             FROM matches m
             JOIN teamMembers tm ON (tm.teamId = m.team1Id OR tm.teamId = m.team2Id)
             WHERE tm.userId = ? AND m.status = 'ongoing'
             ORDER BY m.id ASC`,
            [userId]
        );
        return rows.map((r) => this.map(r));
    } catch (err) {
        this.logger.error("MatchQueries", "findLiveMatchesByUserId failed", err instanceof Error ? err : String(err));
        return [];
    } finally {
        res.conn.release();
    }
}
}