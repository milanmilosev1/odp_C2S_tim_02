import UserWatchlist from "../../../Domain/models/UserWatchlist";
import IUserWatchlistQueries from "../../../Domain/repositories/userWatchlist/IUserWatchlistQueries";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export default class UserWatchlistQueries implements IUserWatchlistQueries{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ){}
    
    private map(r: RowDataPacket): UserWatchlist {
        return new UserWatchlist(r.user_id, r.tournament_id, r.added_at);
    }

    async findByUserId(userId: number): Promise<UserWatchlist[]> {
        const res = await this.db.getReadConnection();

        if(!res) return [];

        try{
            const [result] = await res.conn.execute<RowDataPacket[]>(
                "SELECT * FROM user_watchlist WHERE user_id = ?",
                [userId]
            );
            return result.map((row) => this.map(row));
        }
        catch(err){
            this.logger.error("UserWatchlistRepository", "findByUserId failed", err);
            return [];
        }
        finally{
            res.conn.release();
        }
    }

    async findByUserIdAndTournamentId(userId: number, tournamentId: number): Promise<UserWatchlist> {
        const res = await this.db.getReadConnection();

        if(!res) return new UserWatchlist();

        try{
            const [result] = await res.conn.execute<RowDataPacket[]>(
                "SELECT * FROM user_watchlist WHERE user_id = ? AND tournament_id = ?",
                [userId, tournamentId]
            );
            return result.map((row) => this.map(row))[0] || new UserWatchlist();
        }
        catch(err){
            this.logger.error("UserWatchlistRepository", "findByUserIdAndTournamentId failed", err);
            return new UserWatchlist();
        }
        finally{
            res.conn.release();
        }
    }

    async findAll(): Promise<UserWatchlist[]> {
         const res = await this.db.getReadConnection();

        if(!res) return [];

        try{
            const [result] = await res.conn.execute<RowDataPacket[]>(
                "SELECT * FROM user_watchlist",
                []
            );
            return result.map((row) => this.map(row));
        }
        catch(err){
            this.logger.error("UserWatchlistRepository", "findAll failed", err);
            return [];
        }
        finally{
            res.conn.release();
        }
    }

}