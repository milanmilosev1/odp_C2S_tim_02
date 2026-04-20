import { ResultSetHeader, RowDataPacket } from "mysql2";
import GameDto from "../../../Domain/DTOs/game/GameDto";
import Game from "../../../Domain/models/Game";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { GameGenres } from "../../../Domain/enums/GameGenres";
import IGameCommands from "../../../Domain/repositories/game/IGameCommands";
import IGameQueries from "../../../Domain/repositories/game/IGameQueries";

export default class GameQueries implements IGameQueries{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }
    
    private map(r: RowDataPacket): Game {
        return new Game(r.id,
            r.name,
            r.logo,
            r.genre as GameGenres, 
            r.maxTeamSize, 
            new Date(r.createdAt));
    }

    async findById(id: number): Promise<Game> {
        const res = await this.db.getReadConnection();

        if (!res) return new Game();
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM games WHERE id = ?`, [id]
            );
            return rows.length > 0 ? this.map(rows[0]) : new Game();
        } 
        catch (err) {
            this.logger.error("GameRepository", "findById failed", err);
            return new Game();
        } 
        finally {
            res.conn.release(); 
        }
    }

    async findByName(name: string): Promise<Game> {
        const res = await this.db.getReadConnection();

        if (!res)
            return new Game();
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM games WHERE name = ?`, [name]);

            return rows.length > 0 ? this.map(rows[0]) : new Game();
        }
        catch (err) {
            this.logger.error("GameRepository", "findByName failed", err);
            return new Game();
        }
        finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<Game[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM games ORDER BY id ASC`);
            
            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("GameRepository", "findAll failed", err);
            return [];
        } 
        finally { 
            res.conn.release(); 
        }
    }
}