import { RowDataPacket } from "mysql2";
import TeamMember from "../../../Domain/models/TeamMember";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";
import ITeamMemberQueries from "../../../Domain/repositories/teamMember/ITeamMemberQueries";
import Team from "../../../Domain/models/Team";

interface TeamRow extends RowDataPacket {
    id: number;
    name: string;
    tag: string;
    logo: string | undefined;
    description: string | undefined;
    gameId: number | null;
    createdAt: Date;
}

export default class TeamMemberQueries implements ITeamMemberQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }

    private map(r: RowDataPacket): TeamMember {
        return new TeamMember(
            [r.teamId, r.userId],
            r.teamId,
            r.userId,
            r.role as TeamMemberRole,
            new Date(r.joinedAt)
        );
    }

    private mapTeam(r: TeamRow): Team {
        return new Team(
            r.id,
            r.name,
            r.tag,
            r.logo,
            r.description,
            //TODO
            r.gameId || undefined,
            new Date(r.createdAt)
        );
    }

    async findById(id: number[]): Promise<TeamMember> {
        const res = await this.db.getReadConnection();

        if (!res) return new TeamMember();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT teamId, userId, role, joinedAt
                 FROM teamMembers
                 WHERE teamId = ? AND userId = ?`,
                [id[0], id[1]]
            );

            return rows.length > 0 ? this.map(rows[0]) : new TeamMember();
        }
        catch (err) {
            this.logger.error("TeamMemberQueries", "findById failed", err);
            return new TeamMember();
        }
        finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<TeamMember[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT teamId, userId, role, joinedAt
                 FROM teamMembers
                 ORDER BY joinedAt ASC`
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamMemberQueries", "findAll failed", err);
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByUserId(userId: number): Promise<TeamMember[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT teamId, userId, role, joinedAt
                 FROM teamMembers
                 WHERE userId = ?
                 ORDER BY joinedAt ASC`,
                [userId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamMemberQueries", "findByUserId failed", err);
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByTeamId(teamId: number): Promise<TeamMember[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT teamId, userId, role, joinedAt
                 FROM teamMembers
                 WHERE teamId = ?
                 ORDER BY joinedAt ASC`,
                [teamId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamMemberQueries", "findByTeamId failed", err);
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async checkIfUserAlreadyInTeam(userId: number, teamId: number): Promise<boolean> {
        const teamMember = await this.findById([teamId, userId]);
        return teamMember.teamId !== 0 && teamMember.userId !== 0;
    }

    async findAllTeamsByUserId(userId: number): Promise<Team[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<TeamRow[]>(
                `SELECT 
                     t.id,
                     t.name,
                     t.tag,
                     t.logo,
                     t.description,
                     t.gameId,
                     t.createdAt
                 FROM teams t
                 INNER JOIN teamMembers tm ON tm.teamId = t.id
                 WHERE tm.userId = ?
                 ORDER BY tm.joinedAt ASC`,
                [userId]
            );

            return rows.map((r) => this.mapTeam(r));
        }
        catch (err) {
            this.logger.error("TeamMemberQueries", "findAllTeamsByUserId failed", err);
            return [];
        }
        finally {
            res.conn.release();
        }
    }
}