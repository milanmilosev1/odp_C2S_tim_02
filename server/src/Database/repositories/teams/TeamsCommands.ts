import { ResultSetHeader, RowDataPacket } from "mysql2";
import Team from "../../../Domain/models/Team";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import ITeamCommands, { DeleteTeamCommandResult } from "../../../Domain/repositories/teams/ITeamCommands";

export default class TeamsCommands implements ITeamCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async create(team: Team): Promise<Team> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Team();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO teams (name, tag, logo, description, gameId)
                VALUES (?, ?, ?, ?, ?)
                `,
                [team.name, team.tag, team.logo, team.description, team.gameId]
            );

            if (result.insertId === 0) {
                return new Team();
            }

            return new Team(
                result.insertId,
                team.name,
                team.tag,
                team.logo,
                team.description,
                team.gameId
            );
        } catch (err) {
            this.logger.error("TeamsCommands", "create failed", err instanceof Error ? err : String(err));
            return new Team();
        } finally {
            res.conn.release();
        }
    }

    async update(team: Team): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE teams
                SET name = ?, tag = ?, logo = ?, description = ?, gameId = ?
                WHERE id = ?
                `,
                [
                    team.name,
                    team.tag,
                    team.logo,
                    team.description,
                    team.gameId,
                    team.id
                ]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamsCommands", "update failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }

    async delete(id: number, captainId: number): Promise<DeleteTeamCommandResult> {
        const res = await this.db.getWriteConnection();

        if (!res) return { success: false, reason: "delete_failed" };

        try {
            await res.conn.beginTransaction();

            const [teamRows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT id
                FROM teams
                WHERE id = ?
                FOR UPDATE
                `,
                [id]
            );

            if (teamRows.length === 0) {
                await res.conn.rollback();
                return { success: false, reason: "not_found" };
            }

            const [captainRows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT userId
                FROM teamMembers
                WHERE teamId = ?
                  AND userId = ?
                  AND role = 'captain'
                LIMIT 1
                FOR UPDATE
                `,
                [id, captainId]
            );

            if (captainRows.length === 0) {
                await res.conn.rollback();
                return { success: false, reason: "not_captain" };
            }

            const [ongoingRows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT t.id
                FROM tournamentRegistrations tr
                INNER JOIN tournaments t ON t.id = tr.tournamentId
                WHERE tr.teamId = ?
                  AND t.status = 'ongoing'
                LIMIT 1
                `,
                [id]
            );

            if (ongoingRows.length > 0) {
                await res.conn.rollback();
                return { success: false, reason: "ongoing_tournament" };
            }

            await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM tournamentRegistrations
                WHERE teamId = ?
                `,
                [id]
            );

            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM teams
                WHERE id = ?
                `,
                [id]
            );

            if (result.affectedRows === 0) {
                await res.conn.rollback();
                return { success: false, reason: "delete_failed" };
            }

            await res.conn.commit();
            return { success: true };
        } catch (err) {
            try {
                await res.conn.rollback();
            } catch (rollbackErr) {
                this.logger.error("TeamsCommands", "rollback failed", rollbackErr instanceof Error ? rollbackErr : String(rollbackErr));
            }
            this.logger.error("TeamsCommands", "delete failed", err instanceof Error ? err : String(err));
            return { success: false, reason: "delete_failed" };
        } finally {
            res.conn.release();
        }
    }
}
