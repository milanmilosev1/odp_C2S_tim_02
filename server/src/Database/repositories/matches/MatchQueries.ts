import IMatchQueries from "../../../Domain/repositories/match/IMatchQueries";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import MatchDto from "../../../Domain/DTOs/match/MatchDto";
import { MatchStatus } from "../../../Domain/enums/MatchStatus";
import Match from "../../../Domain/models/Match";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export default class MatchQueries implements IMatchQueries{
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

}