import { RowDataPacket } from "mysql2";
import Team from "../../../Domain/models/Team";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import ITeamQueries from "../../../Domain/repositories/teams/ITeamQueries";

export default class TeamsQueries implements ITeamQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): Team {
        return new Team(
            r.id,
            r.name,
            r.tag,
            r.logo,
            r.description,
            r.gameId,
            new Date(r.createdAt)
        );
    }

    async findById(id: number): Promise<Team> {
        const res = await this.db.getReadConnection();

        if (!res) return new Team();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM teams
                WHERE id = ?
                `,
                [id]
            );

            return rows.length > 0 ? this.map(rows[0]) : new Team();
        } catch (err) {
            this.logger.error("TeamsQueries", "findById failed", err instanceof Error ? err : String(err));
            return new Team();
        } finally {
            res.conn.release();
        }
    }

    async findByName(name: string): Promise<Team> {
        const res = await this.db.getReadConnection();

        if (!res) return new Team();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM teams
                WHERE name = ?
                `,
                [name]
            );

            return rows.length > 0 ? this.map(rows[0]) : new Team();
        } catch (err) {
            this.logger.error("TeamsQueries", "findByName failed", err instanceof Error ? err : String(err));
            return new Team();
        } finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<Team[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM teams
                ORDER BY id ASC
                `
            );

            return rows.map((r) => this.map(r));
        } catch (err) {
            this.logger.error("TeamsQueries", "findAll failed", err instanceof Error ? err : String(err));
            return [];
        } finally {
            res.conn.release();
        }
    }

    async isCaptain(teamId: number, userId: number): Promise<boolean> {
        const res = await this.db.getReadConnection();

        if (!res) return false;

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT userId
                FROM teamMembers
                WHERE teamId = ?
                  AND userId = ?
                  AND role = 'captain'
                LIMIT 1
                `,
                [teamId, userId]
            );

            return rows.length > 0;
        } catch (err) {
            this.logger.error("TeamsQueries", "isCaptain failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }
}