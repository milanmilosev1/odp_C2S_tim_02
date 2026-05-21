import { ResultSetHeader } from "mysql2";
import Team from "../../../Domain/models/Team";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import TeamDto from "../../../Domain/DTOs/team/TeamDto";
import ITeamCommands from "../../../Domain/repositories/teams/ITeamCommands";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";

export default class TeamsCommands implements ITeamCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async create(team: TeamDto): Promise<Team> {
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
            this.logger.error("TeamsCommands", "create failed", err);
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
            this.logger.error("TeamsCommands", "update failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    async delete(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM teams
                WHERE id = ?
                `,
                [id]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamsCommands", "delete failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    async addMember(
        teamId: number,
        userId: number,
        role: TeamMemberRole
    ): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO teamMembers (teamId, userId, role)
                VALUES (?, ?, ?)
                `,
                [teamId, userId, role]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamsCommands", "addMember failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }
}