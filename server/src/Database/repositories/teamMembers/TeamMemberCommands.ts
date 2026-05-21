import { ResultSetHeader, RowDataPacket } from "mysql2";
import TeamMemberDto from "../../../Domain/DTOs/teamMember/TeamMemberDto";
import TeamMember from "../../../Domain/models/TeamMember";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";
import ITeamMemberCommands from "../../../Domain/repositories/teamMember/ITeamMemberCommands";

export default class TeamMemberCommands implements ITeamMemberCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }
    
    async create(dto: TeamMemberDto): Promise<TeamMember> {
        const res = await this.db.getWriteConnection();

        if (!res) return new TeamMember();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO teamMembers (teamId, userId, role) VALUES (?, ?, ?)`,
                [dto.teamId, dto.userId, dto.role]
            );

            if (result.affectedRows === 0)
                return new TeamMember();

            return new TeamMember(
                [dto.teamId, dto.userId],
                dto.teamId,
                dto.userId,
                dto.role,
                new Date()
            );
        }
        catch (err) {
            this.logger.error("TeamMemberRepository", "create failed", err);
            return new TeamMember();
        }
        finally {
            res.conn.release();
        }
    }

   

    async update(teamMember: TeamMember): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE teamMembers SET role = ? WHERE teamId = ? AND userId = ?`,
                [teamMember.role, teamMember.teamId, teamMember.userId]
            );
            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("TeamMemberRepository", "update failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async delete(id: number[]): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM teamMembers WHERE teamId = ? AND userId = ?`,
                [id[0], id[1]]
            );
            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("TeamMemberRepository", "delete failed", err);
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async changeUserToCaptain(id: number[]): Promise<boolean> {
        const teamMember = new TeamMember(id, id[0], id[1], TeamMemberRole.CAPTAIN);
        return this.update(teamMember);
    }

    async changeCaptainToMember(id: number[]): Promise<boolean> {
    const teamMember = new TeamMember(id, id[0], id[1], TeamMemberRole.MEMBER);
    return this.update(teamMember);
    }

    async transferCaptain(
    teamId: number,
    oldCaptainId: number,
    newCaptainId: number
): Promise<boolean> {
    const res = await this.db.getWriteConnection();

    if (!res) return false;

    try {
        await res.conn.beginTransaction();

        const [oldCaptainResult] = await res.conn.execute<ResultSetHeader>(
            `UPDATE teamMembers
             SET role = ?
             WHERE teamId = ? AND userId = ?`,
            [TeamMemberRole.MEMBER, teamId, oldCaptainId]
        );

        if (oldCaptainResult.affectedRows === 0) {
            await res.conn.rollback();
            return false;
        }

        const [newCaptainResult] = await res.conn.execute<ResultSetHeader>(
            `UPDATE teamMembers
             SET role = ?
             WHERE teamId = ? AND userId = ?`,
            [TeamMemberRole.CAPTAIN, teamId, newCaptainId]
        );

        if (newCaptainResult.affectedRows === 0) {
            await res.conn.rollback();
            return false;
        }

        await res.conn.commit();
        return true;
    }
    catch (err) {
        await res.conn.rollback();
        this.logger.error("TeamMemberRepository", "transferCaptain failed", err);
        return false;
    }
    finally {
        res.conn.release();
    }
}
}