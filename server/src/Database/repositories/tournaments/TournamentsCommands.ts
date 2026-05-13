import { ResultSetHeader, RowDataPacket } from "mysql2";
import ITournamentsCommands from "../../../Domain/repositories/tournaments/ITournamentsCommands";
import TournamentDto from "../../../Domain/DTOs/tournament/TournamentDto";
import { Tournament } from "../../../Domain/models/Tournament";
import { TournamentStatus } from "../../../Domain/enums/TournamentStatus";
import { TournamentFormat } from "../../../Domain/enums/TournamentFormat";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export default class TournamentsCommands implements ITournamentsCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    public async create(tournament: TournamentDto): Promise<Tournament> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return new Tournament();
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO tournaments
                 (name, gameId, format, maxTeams, minTeamSize, prizePool, registrationDeadline, startDate, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    tournament.name,
                    tournament.gameId,
                    tournament.format,
                    tournament.maxTeams,
                    tournament.minTeamSize,
                    tournament.prizePool,
                    tournament.registrationDeadline,
                    tournament.startDate,
                    tournament.status
                ]
            );

            if (result.affectedRows === 0) {
                return new Tournament();
            }

            return await this.findCreatedTournament(result.insertId);
        } catch (err) {
            this.logger.error("TournamentsCommands", "create failed", err);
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
                `UPDATE tournaments
                 SET name = ?,
                     gameId = ?,
                     format = ?,
                     maxTeams = ?,
                     minTeamSize = ?,
                     prizePool = ?,
                     registrationDeadline = ?,
                     startDate = ?,
                     status = ?
                 WHERE id = ?`,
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
            this.logger.error("TournamentsCommands", "update failed", err);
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
                `DELETE FROM tournaments
                 WHERE id = ?`,
                [id]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentsCommands", "delete failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async findCreatedTournament(id: number): Promise<Tournament> {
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
            this.logger.error("TournamentsCommands", "findCreatedTournament failed", err);
            return new Tournament();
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