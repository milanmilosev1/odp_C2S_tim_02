import { ResultSetHeader, RowDataPacket } from "mysql2";
import GameDto from "../../../Domain/DTOs/game/GameDto";
import Game from "../../../Domain/models/Game";
import IGameCommands from "../../../Domain/repositories/game/IGameCommands";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export default class GameCommands implements IGameCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }

    async create(game: Game): Promise<Game> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Game();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO games (name, logo, genre, maxTeamSize)
                 VALUES (?, ?, ?, ?)`,
                [
                    game.name,
                    game.logo ?? '',
                    game.genre,
                    game.maxTeamSize
                ]
            );

            if (result.insertId === 0) return new Game();

            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, logo, genre, maxTeamSize, createdAt
                 FROM games
                 WHERE id = ?`,
                [result.insertId]
            );

            return rows.length > 0 ? new Game(
                rows[0].id,
                rows[0].name,
                rows[0].logo ?? '',
                rows[0].genre,
                rows[0].maxTeamSize,
                new Date(rows[0].createdAt)
            ) : new Game();
        }
        catch (err) {
            this.logger.error("GameCommands", "create failed", err instanceof Error ? err : String(err));
            return new Game();
        }
        finally {
            res.conn.release();
        }
    }

    async update(id: number, game: Game): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE games
                 SET name = ?, logo = ?, genre = ?, maxTeamSize = ?
                 WHERE id = ?`,
                [
                    game.name,
                    game.logo ?? '',
                    game.genre,
                    game.maxTeamSize,
                    id
                ]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("GameCommands", "update failed", err instanceof Error ? err : String(err));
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
                `DELETE FROM games WHERE id = ?`,
                [id]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("GameCommands", "delete failed", err instanceof Error ? err : String(err));
            return false;
        }
        finally {
            res.conn.release();
        }
    }
}
