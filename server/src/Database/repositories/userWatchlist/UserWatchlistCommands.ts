import UserWatchlist from "../../../Domain/models/UserWatchlist";
import IUserWatchlistCommands from "../../../Domain/repositories/userWatchlist/IUserWatchlistCommands";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export default class UserWatchlistCommands implements IUserWatchlistCommands{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ){}

    async create(userWatchlist: UserWatchlist): Promise<UserWatchlist> {
        const res = await this.db.getWriteConnection();

        if(!res) return new UserWatchlist();

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                "INSERT INTO user_watchlist (user_id, tournament_id, added_at) VALUES (?, ?, ?)",
                [userWatchlist.userId, userWatchlist.tournamentId, userWatchlist.addedAt]
            );
            return new UserWatchlist(userWatchlist.userId, userWatchlist.tournamentId, userWatchlist.addedAt);
        }
        catch(err){
            this.logger.error("UserWatchlistRepository", "create failed", err);
            return new UserWatchlist();
        }
        finally{
            res.conn.release();
        }
    }

    async delete(userId: number, tournamentId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if(!res) return false;

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                "DELETE FROM user_watchlist WHERE user_id = ? AND tournament_id = ?",
                [userId, tournamentId]
            );
            return result.affectedRows > 0;
        }
        catch(err){
            this.logger.error("UserWatchlistRepository", "delete failed", err);
            return false;
        }
        finally{
            res.conn.release();
        }
    }
    
    async update(userWatchlist: UserWatchlist): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if(!res) return false;

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                "UPDATE user_watchlist SET added_at = ? WHERE user_id = ? AND tournament_id = ?",
                [userWatchlist.addedAt, userWatchlist.userId, userWatchlist.tournamentId]
            );
            return result.affectedRows > 0;
        }
        catch(err){
            this.logger.error("UserWatchlistRepository", "update failed", err);
            return false;
        }
        finally{
            res.conn.release();
        }
    }
}