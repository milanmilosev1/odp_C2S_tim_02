import { ResultSetHeader, RowDataPacket } from "mysql2";
import TeamMemberDto from "../../../Domain/DTOs/teamMember/TeamMemberDto";
import TeamMember from "../../../Domain/models/TeamMember";
import ITeamMemberRepository from "../../../Domain/repositories/teamMember/ITeamMemberRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";

export default class TeamMemberRepository implements ITeamMemberRepository {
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
                `SELECT * FROM teamMembers WHERE teamId = ? AND userId = ?`,
                [id[0], id[1]]  // fix: dodati zarez između SQL i parametara
            );

            return rows.length > 0 ? this.map(rows[0]) : new TeamMember();
        }
        catch (err) {
            this.logger.error("TeamMemberRepository", "findById failed", err);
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
                `SELECT * FROM teamMembers ORDER BY joinedAt ASC`
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamMemberRepository", "findAll failed", err);
            return [];
        }
        finally {
            res.conn.release();
        }
    }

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

    async findByUserId(userId: number): Promise<TeamMember[]> {
        const res = await this.db.getReadConnection(); 

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM teamMembers WHERE userId = ?`,
                [userId] 
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamMemberRepository", "findByUserId failed", err);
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
                `SELECT * FROM teamMembers WHERE teamId = ?`,
                [teamId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamMemberRepository", "findByTeamId failed", err);
            return [];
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

    async checkIfUserAlreadyInTeam(userId: number, teamId: number): Promise<boolean> {
        const teamMember = await this.findById([teamId, userId]);
        return teamMember.userId !== 0;
    }
}