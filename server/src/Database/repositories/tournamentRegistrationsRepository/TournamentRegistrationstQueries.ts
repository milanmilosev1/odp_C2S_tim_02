import { RowDataPacket } from "mysql2";
import { TournamentRegistrationStatus } from "../../../Domain/enums/TournamentRegistrationStatus";
import TournamentRegistration from "../../../Domain/models/TournamentRegistration";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import ITournamentRegistrationsQueries from "../../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsQueries";

export default class TournamentRegistrationsQueries implements ITournamentRegistrationsQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): TournamentRegistration {
        return new TournamentRegistration(
            r.tournamentId,
            r.teamId,
            new Date(r.registeredAt),
            r.status as TournamentRegistrationStatus,
            r.seed
        );
    }

    async findById(tournamentId: number, teamId: number): Promise<TournamentRegistration> {
        const res = await this.db.getReadConnection();

        if (!res) return new TournamentRegistration();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM tournamentRegistrations
                WHERE tournamentId = ?
                  AND teamId = ?
                `,
                [tournamentId, teamId]
            );

            return rows.length > 0 ? this.map(rows[0]) : new TournamentRegistration();
        } catch (err) {
            this.logger.error("TournamentRegistrationsQueries", "findById failed", err);
            return new TournamentRegistration();
        } finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM tournamentRegistrations
                ORDER BY tournamentId ASC, teamId ASC
                `
            );

            return rows.map((r) => this.map(r));
        } catch (err) {
            this.logger.error("TournamentRegistrationsQueries", "findAll failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    async findByTournamentId(tournamentId: number): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM tournamentRegistrations
                WHERE tournamentId = ?
                ORDER BY registeredAt ASC
                `,
                [tournamentId]
            );

            return rows.map((r) => this.map(r));
        } catch (err) {
            this.logger.error("TournamentRegistrationsQueries", "findByTournamentId failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    async findByTeamId(teamId: number): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM tournamentRegistrations
                WHERE teamId = ?
                ORDER BY registeredAt DESC
                `,
                [teamId]
            );

            return rows.map((r) => this.map(r));
        } catch (err) {
            this.logger.error("TournamentRegistrationsQueries", "findByTeamId failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    async findByStatus(status: TournamentRegistrationStatus): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM tournamentRegistrations
                WHERE status = ?
                ORDER BY registeredAt DESC
                `,
                [status]
            );

            return rows.map((r) => this.map(r));
        } catch (err) {
            this.logger.error("TournamentRegistrationsQueries", "findByStatus failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    async countByTournamentId(tournamentId: number): Promise<number> {
        const res = await this.db.getReadConnection();

        if (!res) return 0;

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT COUNT(*) AS count
                FROM tournamentRegistrations
                WHERE tournamentId = ?
                `,
                [tournamentId]
            );

            return Number(rows[0]?.count ?? 0);
        } catch (err) {
            this.logger.error("TournamentRegistrationsQueries", "countByTournamentId failed", err);
            return 0;
        } finally {
            res.conn.release();
        }
    }
}