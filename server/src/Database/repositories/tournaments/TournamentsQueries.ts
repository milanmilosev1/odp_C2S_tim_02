import { RowDataPacket } from "mysql2";
import ITournamentsQueries from "../../../Domain/repositories/tournaments/ITournamentsQueries";
import { Tournament } from "../../../Domain/models/Tournament";
import { TournamentStatus } from "../../../Domain/enums/TournamentStatus";
import { TournamentFormat } from "../../../Domain/enums/TournamentFormat";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export default class TournamentsQueries implements ITournamentsQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    public async findById(id: number): Promise<Tournament> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return new Tournament();
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status, createdAt
                 FROM tournaments
                 WHERE id = ?`,
                [id]
            );

            if (rows.length === 0) {
                return new Tournament();
            }

            return this.mapTournament(rows[0]);
        } catch (err) {
            this.logger.error("TournamentsQueries", "findById failed", err instanceof Error ? err : String(err));
            return new Tournament();
        } finally {
            res.conn.release();
        }
    }

    public async findByName(name: string): Promise<Tournament> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return new Tournament();
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status, createdAt
                 FROM tournaments
                 WHERE name = ?`,
                [name]
            );

            if (rows.length === 0) {
                return new Tournament();
            }

            return this.mapTournament(rows[0]);
        } catch (err) {
            this.logger.error("TournamentsQueries", "findByName failed", err instanceof Error ? err : String(err));
            return new Tournament();
        } finally {
            res.conn.release();
        }
    }

    public async findAll(): Promise<Tournament[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status, createdAt
                 FROM tournaments
                 ORDER BY startDate ASC`
            );

            return rows.map((row: RowDataPacket) => this.mapTournament(row));
        } catch (err) {
            this.logger.error("TournamentsQueries", "findAll failed", err instanceof Error ? err : String(err));
            return [];
        } finally {
            res.conn.release();
        }
    }

    public async findByStatus(status: TournamentStatus): Promise<Tournament[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status, createdAt
                 FROM tournaments
                 WHERE status = ?
                 ORDER BY startDate ASC`,
                [status]
            );

            return rows.map((row: RowDataPacket) => this.mapTournament(row));
        } catch (err) {
            this.logger.error("TournamentsQueries", "findByStatus failed", err instanceof Error ? err : String(err));
            return [];
        } finally {
            res.conn.release();
        }
    }

    public async findByGameId(gameId: number): Promise<Tournament[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status, createdAt
                 FROM tournaments
                 WHERE gameId = ?
                 ORDER BY startDate ASC`,
                [gameId]
            );

            return rows.map((row: RowDataPacket) => this.mapTournament(row));
        } catch (err) {
            this.logger.error("TournamentsQueries", "findByGameId failed", err instanceof Error ? err : String(err));
            return [];
        } finally {
            res.conn.release();
        }
    }

    public async findByFormat(format: TournamentFormat): Promise<Tournament[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status, createdAt
                 FROM tournaments
                 WHERE format = ?
                 ORDER BY startDate ASC`,
                [format]
            );

            return rows.map((row: RowDataPacket) => this.mapTournament(row));
        } catch (err) {
            this.logger.error("TournamentsQueries", "findByFormat failed", err instanceof Error ? err : String(err));
            return [];
        } finally {
            res.conn.release();
        }
    }

    private mapTournament(row: RowDataPacket): Tournament {
        return new Tournament(
            row.id,
            row.name,
            row.gameId,
            row.format as TournamentFormat,
            row.maxTeams,
            row.minTeamSize,
            Number(row.prizePool ?? 0),
            new Date(row.registrationDeadline),
            new Date(row.startDate),
            row.status as TournamentStatus,
            new Date(row.createdAt)
        );
    }
}