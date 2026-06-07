import { ResultSetHeader } from "mysql2";
import TournamentRegistration from "../../../Domain/models/TournamentRegistration";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import ITournamentRegistrationsCommands from "../../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsCommands";

export default class TournamentRegistrationsCommands implements ITournamentRegistrationsCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async create(registration: TournamentRegistration): Promise<TournamentRegistration> {
        const res = await this.db.getWriteConnection();

        if (!res) return new TournamentRegistration();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO tournamentRegistrations (tournamentId, teamId, registeredAt, status, seed)
                VALUES (?, ?, ?, ?, ?)
                `,
                [
                    registration.tournamentId,
                    registration.teamId,
                    registration.registeredAt,
                    registration.status,
                    registration.seed
                ]
            );

            if (result.affectedRows === 0) {
                return new TournamentRegistration();
            }

            return new TournamentRegistration(
                registration.tournamentId,
                registration.teamId,
                registration.registeredAt,
                registration.status,
                registration.seed
            );
        } catch (err) {
            this.logger.error("TournamentRegistrationsCommands", "create failed", err instanceof Error ? err : String(err));
            return new TournamentRegistration();
        } finally {
            res.conn.release();
        }
    }

    async update(registration: TournamentRegistration): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE tournamentRegistrations
                SET registeredAt = ?,
                    status = ?,
                    seed = ?
                WHERE tournamentId = ?
                  AND teamId = ?
                `,
                [
                    registration.registeredAt,
                    registration.status,
                    registration.seed,
                    registration.tournamentId,
                    registration.teamId
                ]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentRegistrationsCommands", "update failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }

    async delete(tournamentId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM tournamentRegistrations
                WHERE tournamentId = ?
                  AND teamId = ?
                `,
                [tournamentId, teamId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentRegistrationsCommands", "delete failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }
}