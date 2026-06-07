import { ResultSetHeader } from "mysql2";
import ITournamentsCommands from "../../../Domain/repositories/tournaments/ITournamentsCommands";
import { Tournament } from "../../../Domain/models/Tournament";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export default class TournamentsCommands implements ITournamentsCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    public async create(tournament: Tournament): Promise<Tournament> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return new Tournament();
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO tournaments
                    (name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status, createdAt)
                VALUES
                    (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `,
                [
                    tournament.name,
                    tournament.gameId,
                    tournament.format,
                    tournament.maxTeams,
                    tournament.minTeamSize,
                    tournament.prizePool,
                    tournament.registrationDeadline,
                    tournament.startDate,
                    tournament.status,
                    tournament.createdAt
                ]
            );

            if (result.insertId === 0) {
                return new Tournament();
            }

            return new Tournament(
                result.insertId,
                tournament.name,
                tournament.gameId,
                tournament.format,
                tournament.maxTeams,
                tournament.minTeamSize,
                tournament.prizePool,
                tournament.registrationDeadline,
                tournament.startDate,
                tournament.status,
                tournament.createdAt
                
            );
        } catch (err) {
            this.logger.error("TournamentsCommands", "create failed", err instanceof Error ? err : String(err));
            return new Tournament();
        } finally {
            res.conn.release();
        }
    }

    public async update(tournament: Tournament): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE tournaments
                SET name = ?,
                    gameId = ?,
                    format = ?,
                    maxTeams = ?,
                    minTeamSize = ?,
                    prizePool = ?,
                    registrationDeadline = ?,
                    startDate = ?,
                    status = ?
                WHERE id = ?
                `,
                [
                    tournament.name,
                    tournament.gameId,
                    tournament.format,
                    tournament.maxTeams,
                    tournament.minTeamSize,
                    tournament.prizePool,
                    tournament.registrationDeadline,
                    tournament.startDate,
                    tournament.status,
                    tournament.id
                ]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentsCommands", "update failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }

    public async delete(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM tournaments
                WHERE id = ?
                `,
                [id]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentsCommands", "delete failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }
}