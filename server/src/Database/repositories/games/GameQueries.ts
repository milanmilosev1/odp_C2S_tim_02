import { RowDataPacket } from "mysql2";
import Game from "../../../Domain/models/Game";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { GameGenres } from "../../../Domain/enums/GameGenres";
import IGameQueries from "../../../Domain/repositories/game/IGameQueries";

export default class GameQueries implements IGameQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }

    private map(r: RowDataPacket): Game {
    return new Game(
        r.id,
        r.name,
        r.logo ?? '',
        r.genre as GameGenres,
        r.maxTeamSize,
        new Date(r.createdAt)
    );
}

    async findById(id: number): Promise<Game> {
        const res = await this.db.getReadConnection();

        if (!res) return new Game();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, logo, genre, maxTeamSize, createdAt
                 FROM games
                 WHERE id = ?`,
                [id]
            );

            return rows.length > 0 ? this.map(rows[0]) : new Game();
        }
        catch (err) {
            this.logger.error("GameQueries", "findById failed", err instanceof Error ? err : String(err));
            return new Game();
        }
        finally {
            res.conn.release();
        }
    }

    async findByName(name: string): Promise<Game> {
        const res = await this.db.getReadConnection();

        if (!res) return new Game();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, logo, genre, maxTeamSize, createdAt
                 FROM games
                 WHERE name = ?`,
                [name]
            );

            return rows.length > 0 ? this.map(rows[0]) : new Game();
        }
        catch (err) {
            this.logger.error("GameQueries", "findByName failed", err instanceof Error ? err : String(err));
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
                `SELECT id, name, logo, genre, maxTeamSize, createdAt
                 FROM games
                 ORDER BY id ASC`
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("GameQueries", "findAll failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }
}