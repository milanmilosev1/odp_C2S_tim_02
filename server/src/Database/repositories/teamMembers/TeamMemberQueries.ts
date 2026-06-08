import { RowDataPacket } from "mysql2";
import TeamMember from "../../../Domain/models/TeamMember";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";
import ITeamMemberQueries from "../../../Domain/repositories/teamMember/ITeamMemberQueries";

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
            this.logger.error("TeamMemberQueries", "findById failed", err instanceof Error ? err : String(err));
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
            this.logger.error("TeamMemberQueries", "findAll failed", err instanceof Error ? err : String(err));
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
            this.logger.error("TeamMemberQueries", "findByUserId failed", err instanceof Error ? err : String(err));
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
            this.logger.error("TeamMemberQueries", "findByTeamId failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }
}
