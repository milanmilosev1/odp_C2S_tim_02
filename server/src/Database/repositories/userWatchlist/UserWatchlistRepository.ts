import UserWatchlist from "../../../Domain/models/UserWatchlist";
import IUserWatchlistRepository from "../../../Domain/repositories/userWatchlist/IUserWatchlistRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export default class UserWatchlistRepository implements IUserWatchlistRepository{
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