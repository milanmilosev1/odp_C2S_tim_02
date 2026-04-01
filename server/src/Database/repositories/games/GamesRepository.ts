import { ResultSetHeader, RowDataPacket } from "mysql2";
import GameDto from "../../../Domain/DTOs/game/GameDto";
import Game from "../../../Domain/models/Game";
import IGameRepository from "../../../Domain/repositories/game/IGameRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { GameGenres } from "../../../Domain/enums/GameGenres";
import { realpath } from "node:fs";

export default class GamesRepository implements IGameRepository{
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

    async create(game: GameDto): Promise<Game> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Game();
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO games (name, logo, genre, maxTeamSize) VALUES (?, ?, ?, ?)`,
                [game.name, game.logo, game.genre, game.maxTeamSize]
            );

            if (result.insertId === 0)
                return new Game();

            return new Game(result.insertId, game.name, game.logo, game.genre, game.maxTeamSize);
        } 
        catch (err) {
            this.logger.error("GameRepository", "create failed", err);
            return new Game();
        } 
        finally {
            res.conn.release();
        }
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

    async update(game: Game): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE games SET name = ?, logo = ?, genre = ?, maxTeamSize = ? WHERE id = ?`,
                [game.name, game.logo, game.genre, game.maxTeamSize, game.id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("GameRepository", "update failed", err);
            return false;
        } 
        finally { 
            res.conn.release(); 
        }
    }

    async delete(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if(!res) return false;

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM games WHERE id = ?`
                [id]
            );
            return result.affectedRows > 0;
        }
        catch (err){
            this.logger.error("GameRepository", "Deletion failed", err);
            return false;
        }
        finally{
            res.conn.release();
        }
    }
}