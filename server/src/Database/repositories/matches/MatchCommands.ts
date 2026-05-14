import { ResultSetHeader, RowDataPacket } from "mysql2";
import MatchDto from "../../../Domain/DTOs/match/MatchDto";
import { MatchStatus } from "../../../Domain/enums/MatchStatus";
import Match from "../../../Domain/models/Match";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { Request } from 'express';
import IMatchCommands from "../../../Domain/repositories/match/IMatchCommands";

export default class MatchCommands implements IMatchCommands{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService 
    ) {}
    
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

    async createFromTournament(tournamentId: number, team1Id: number, team2Id: number, round: number, status: MatchStatus): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matches (team1Id, team2Id, tournamentId, round, status) VALUES (?, ?, ?, ?, ?)`,
                [team1Id, team2Id, tournamentId, round, status]
            );

            return result.insertId !== 0;
        } 
        catch (err) {
            this.logger.error("MatchRepository", "createFromTournament failed", err);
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