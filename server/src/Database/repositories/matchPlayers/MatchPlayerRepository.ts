import { ResultSetHeader, RowDataPacket } from "mysql2";
import MatchPlayer from "../../../Domain/models/MatchPlayer";
import IMatchPlayerRepository from "../../../Domain/repositories/matchPlayer/IMatchPlayerCommands";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { RecordWithTtl } from "node:dns";

export default class MatchPlayerRepository implements IMatchPlayerRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ){}
    
    async create(matchPlayer: MatchPlayer): Promise<MatchPlayer> {
        const res = await this.db.getWriteConnection();

        if(!res) return new MatchPlayer();

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matchPlayers (matchId, userId, teamId, performanceNotes) VALUES (?, ?, ?, ?)`,
                [matchPlayer.matchId, matchPlayer.userId, matchPlayer.teamId, matchPlayer.performanceNotes]
            );

            if (result.insertId === 0)
                return new MatchPlayer();

            return new MatchPlayer(result.insertId, matchPlayer.userId, matchPlayer.teamId, matchPlayer.performanceNotes);
        }
        catch(err){
            this.logger.error("MatchPlayerRepository", "create failed", err);
            throw err;
        }
        finally{
            res.conn.release();
        }
    }

    async update(matchPlayer: MatchPlayer): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if(!res) return false;

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE matchPlayers SET teamId = ?, performanceNotes = ? WHERE matchId = ? AND userId = ?`,
                [matchPlayer.teamId, matchPlayer.performanceNotes, matchPlayer.matchId, matchPlayer.userId]
            );
            return result.affectedRows > 0;
        }
        catch(err){
            this.logger.error("MatchPlayerRepository", "update failed", err);
            throw err;
        }
        finally{
            res.conn.release();
        }
    }

    async delete(matchId: number, userId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if(!res) return false;

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM matchPlayers WHERE matchId = ? AND userId = ?`, [matchId, userId]
            );
            return result.affectedRows > 0;
        }
        catch(err){
            this.logger.error("MatchPlayerRepository", "delete failed", err);
            throw err;
        }
        finally{
            res.conn.release();
        }
    }
}