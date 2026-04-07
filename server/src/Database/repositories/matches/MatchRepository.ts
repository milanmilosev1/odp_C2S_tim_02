import { ResultSetHeader, RowDataPacket } from "mysql2";
import MatchDto from "../../../Domain/DTOs/match/MatchDto";
import { MatchStatus } from "../../../Domain/enums/MatchStatus";
import Match from "../../../Domain/models/Match";
import IMatchRepository from "../../../Domain/repositories/match/IMatchRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { Request } from 'express';

export default class MatchRepository implements IMatchRepository{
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

    async findById(id: number): Promise<Match> {
        const res = await this.db.getReadConnection();
        
        if (!res) return new Match();
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM matches WHERE id = ?`, [id]
            );
            return rows.length > 0 ? this.map(rows[0]) : new Match();
        } 
        catch (err) {
            this.logger.error("MatchRepository", "findById failed", err);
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
                `SELECT * FROM matches ORDER BY id ASC`, []
            );
            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("MatchRepository", "findAll failed", err);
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
                `SELECT * FROM matches WHERE tournamentId = ?`, [tournamentId]
            );
            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("MatchRepository", "findByTournamentId failed", err);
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
                `SELECT * FROM matches WHERE tournamentId = ? AND round = ?`, [tournamentId, round]
            );
            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("MatchRepository", "findByTournamentAndRound failed", err);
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
                `SELECT * FROM matches WHERE team1Id = ? OR team2Id = ?`, [teamId, teamId]
            );
            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("MatchRepository", "findByTeamId failed", err);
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
                `SELECT * FROM matches WHERE status = ?`, [status]
            );
            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("MatchRepository", "findByStatus failed", err);
            return [];
        } 
        finally {
            res.conn.release(); 
        }
    }

    async create(dto: MatchDto): Promise<Match> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Match();
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matches (team1Id, team2Id, tournamentId, round, status) VALUES (?, ?, ?, ?, ?)`,
                [dto.team1Id, dto.team2Id, dto.tournamentId, dto.round, dto.status]
            );

            if (result.insertId === 0)
                return new Match();

            return new Match(result.insertId, dto.team1Id, dto.team2Id, dto.tournamentId, dto.round, dto.status);
        } 
        catch (err) {
            this.logger.error("MatchRepository", "create failed", err);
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
                `UPDATE matches SET team1Id = ?, team2Id = ?, tournamentId = ?, round = ?, status = ? WHERE id = ?`,
                [match.team1Id, match.team2Id, match.tournamentId, match.round, match.status, match.id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("MatchRepository", "update failed", err);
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
                `DELETE FROM matches WHERE id = ?`, [id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("MatchRepository", "delete failed", err);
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
                `UPDATE matches SET scheduledAt = ? WHERE id = ?`, [scheduledAt, id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("MatchRepository", "schedule failed", err);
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
                `UPDATE matches SET status = ? WHERE id = ?`, [MatchStatus.ONGOING, id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("MatchRepository", "start failed", err);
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
            const [result] =  await res.conn.execute<ResultSetHeader>(
                `UPDATE matches SET status = ?, winnerId = ?, score = ?, playedAt = ? WHERE id = ?`, 
                [MatchStatus.COMPLETED, winnerId, score, playedAt || new Date(), id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("MatchRepository", "complete failed", err);
            return false;
        } 
        finally { 
            res.conn.release(); 
        }
    }
}