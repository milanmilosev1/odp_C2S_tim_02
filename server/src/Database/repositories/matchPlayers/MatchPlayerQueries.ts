import IMatchPlayerQueries from "../../../Domain/repositories/matchPlayer/IMatchPlayerQueries";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import MatchPlayer from "../../../Domain/models/MatchPlayer";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { RecordWithTtl } from "node:dns";

export default class MatchPlayerQueries implements IMatchPlayerQueries{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ){}

    private map(r: RowDataPacket): MatchPlayer {
        return new MatchPlayer(
            r.matchId,
            r.userId,
            r.teamId,
            r.performanceNotes
        );
    }

    async findById(matchId: number, userId: number): Promise<MatchPlayer> {
        const res = await this.db.getReadConnection();
        
        if (!res) return new MatchPlayer();
        
        try{    
            const [result] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM matchPlayers WHERE matchId = ? AND userId = ?`, [matchId, userId]
            );
            return result.length > 0 ? this.map(result[0]) : new MatchPlayer();
        }
        catch(err){
            this.logger.error("MatchPlayerRepository", "findById failed", err);
            return new MatchPlayer();
        }
        finally{
            res.conn.release();
        }
    }

    async findAll(): Promise<MatchPlayer[]> {
        const res = await this.db.getReadConnection();
        
        if (!res) return [];
        
        try{    
            const [result] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM matchPlayers`, []
            );
            return result.length > 0 ? result.map(this.map.bind(this)) : [new MatchPlayer()];
        }
        catch(err){
            this.logger.error("MatchPlayerRepository", "findAll failed", err);
            return [];
        }
        finally{
            res.conn.release();
        }
    }

    async findByTeamId(teamId: number): Promise<MatchPlayer[]> {
        const res = await this.db.getReadConnection();
        
        if (!res) return [];
        
        try{    
            const [result] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM matchPlayers WHERE teamId = ?`, [teamId]
            );
            return result.length > 0 ? result.map(this.map.bind(this)) : [new MatchPlayer()];
        }
        catch(err){
            this.logger.error("MatchPlayerRepository", "findByTeamId failed", err);
            return [];
        }
        finally{
            res.conn.release();
        }
    }

}