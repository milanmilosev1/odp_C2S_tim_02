import TeamDto from "../../Domain/DTOs/team/TeamDto";
import Team from "../../Domain/models/Team";
import ITeamCommands from "../../Domain/repositories/teams/ITeamCommands";
import ITeamQueries from "../../Domain/repositories/teams/ITeamQueries";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../Database/connection/DbConnectionPool";
import { ResultSetHeader, RowDataPacket } from "mysql2";

export default class TeamService {
    public constructor(
        private readonly teamQueries: ITeamQueries,
        private readonly teamCommands: ITeamCommands,
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async findAll(): Promise<Team[]> {
        return await this.teamQueries.findAll();
    }

    async findById(id: number): Promise<Team> {
        return await this.teamQueries.findById(id);
    }

    async findByName(name: string): Promise<Team> {
        return await this.teamQueries.findByName(name);
    }

    async create(dto: TeamDto, userId: number): Promise<Team> {
        const createdTeam = await this.teamCommands.create(dto);

        if (!createdTeam.id) {
            return new Team();
        }

        const captainAdded = await this.addMember(
            createdTeam.id,
            userId,
            "captain"
        );

        if (!captainAdded) {
            return new Team();
        }

        return createdTeam;
    }

    async update(id: number, dto: TeamDto, userId: number): Promise<boolean> {
        const existingTeam = await this.teamQueries.findById(id);

        if (!existingTeam.gameId) {
            return false;
        }

        const isCaptain = await this.isCaptain(id, userId);

        if (!isCaptain) {
            return false;
        }

        const updatedTeam = new Team(
            id,
            dto.name,
            dto.tag,
            dto.logo,
            dto.description,
            dto.gameId,
            existingTeam.createdAt
        );

        return await this.teamCommands.update(updatedTeam);
    }

    async delete(id: number, userId: number): Promise<boolean> {
        const existingTeam = await this.teamQueries.findById(id);

        if (!existingTeam.gameId) {
            return false;
        }

        const isCaptain = await this.isCaptain(id, userId);

        if (!isCaptain) {
            return false;
        }

        return await this.teamCommands.delete(id);
    }

    async invitePlayer(
        teamId: number,
        captainId: number,
        inviteeId: number
    ): Promise<boolean> {
        const team = await this.teamQueries.findById(teamId);

        if (!team.gameId) {
            return false;
        }

        const captain = await this.isCaptain(teamId, captainId);

        if (!captain) {
            return false;
        }

        if (captainId === inviteeId) {
            return false;
        }

        const alreadyMember = await this.isTeamMember(teamId, inviteeId);

        if (alreadyMember) {
            return false;
        }

        const alreadyInvited = await this.hasPendingInvitation(teamId, inviteeId);

        if (alreadyInvited) {
            return false;
        }

        return await this.createInvitation(teamId, captainId, inviteeId);
    }

    async respondToInvitation(
        teamId: number,
        userId: number,
        accepted: boolean
    ): Promise<boolean> {
        const invitationId = await this.findPendingInvitationId(teamId, userId);

        if (!invitationId) {
            return false;
        }

        const invitationUpdated = await this.updateInvitationStatus(
            invitationId,
            accepted
        );

        if (!invitationUpdated) {
            return false;
        }

        if (!accepted) {
            return true;
        }

        const alreadyMember = await this.isTeamMember(teamId, userId);

        if (alreadyMember) {
            return false;
        }

        return await this.addMember(teamId, userId, "member");
    }

    async removeMember(
        teamId: number,
        captainId: number,
        memberId: number
    ): Promise<boolean> {
        const captain = await this.isCaptain(teamId, captainId);

        if (!captain) {
            return false;
        }

        if (captainId === memberId) {
            return false;
        }

        const memberExists = await this.isTeamMember(teamId, memberId);

        if (!memberExists) {
            return false;
        }

        const memberIsCaptain = await this.isCaptain(teamId, memberId);

        if (memberIsCaptain) {
            return false;
        }

        return await this.deleteMember(teamId, memberId);
    }

    async transferCaptain(
        teamId: number,
        currentCaptainId: number,
        newCaptainId: number
    ): Promise<boolean> {
        const currentUserIsCaptain = await this.isCaptain(
            teamId,
            currentCaptainId
        );

        if (!currentUserIsCaptain) {
            return false;
        }

        if (currentCaptainId === newCaptainId) {
            return false;
        }

        const newCaptainIsMember = await this.isTeamMember(
            teamId,
            newCaptainId
        );

        if (!newCaptainIsMember) {
            return false;
        }

        return await this.changeCaptain(
            teamId,
            currentCaptainId,
            newCaptainId
        );
    }

    async leaveTeam(teamId: number, userId: number): Promise<boolean> {
        const isMember = await this.isTeamMember(teamId, userId);

        if (!isMember) {
            return false;
        }

        const captain = await this.isCaptain(teamId, userId);

        if (captain) {
            return false;
        }

        return await this.deleteMember(teamId, userId);
    }

    private async isTeamMember(
        teamId: number,
        userId: number
    ): Promise<boolean> {
        const res = await this.db.getReadConnection();

        if (!res) return false;

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT userId
                FROM teamMembers
                WHERE teamId = ?
                  AND userId = ?
                LIMIT 1
                `,
                [teamId, userId]
            );

            return rows.length > 0;
        } catch (err) {
            this.logger.error("TeamService", "isTeamMember failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async isCaptain(
        teamId: number,
        userId: number
    ): Promise<boolean> {
        const res = await this.db.getReadConnection();

        if (!res) return false;

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT userId
                FROM teamMembers
                WHERE teamId = ?
                  AND userId = ?
                  AND role = 'captain'
                LIMIT 1
                `,
                [teamId, userId]
            );

            return rows.length > 0;
        } catch (err) {
            this.logger.error("TeamService", "isCaptain failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async hasPendingInvitation(
        teamId: number,
        inviteeId: number
    ): Promise<boolean> {
        const res = await this.db.getReadConnection();

        if (!res) return false;

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT id
                FROM teamInvitations
                WHERE teamId = ?
                  AND inviteeId = ?
                  AND status = 'pending'
                LIMIT 1
                `,
                [teamId, inviteeId]
            );

            return rows.length > 0;
        } catch (err) {
            this.logger.error("TeamService", "hasPendingInvitation failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async findPendingInvitationId(
        teamId: number,
        inviteeId: number
    ): Promise<number> {
        const res = await this.db.getReadConnection();

        if (!res) return 0;

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT id
                FROM teamInvitations
                WHERE teamId = ?
                  AND inviteeId = ?
                  AND status = 'pending'
                LIMIT 1
                `,
                [teamId, inviteeId]
            );

            return rows.length > 0 ? rows[0].id : 0;
        } catch (err) {
            this.logger.error("TeamService", "findPendingInvitationId failed", err);
            return 0;
        } finally {
            res.conn.release();
        }
    }

    private async addMember(
        teamId: number,
        userId: number,
        role: "captain" | "member"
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
            this.logger.error("TeamService", "addMember failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async createInvitation(
        teamId: number,
        inviterId: number,
        inviteeId: number
    ): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO teamInvitations (
                    teamId,
                    inviterId,
                    inviteeId,
                    status
                )
                VALUES (?, ?, ?, 'pending')
                `,
                [teamId, inviterId, inviteeId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamService", "createInvitation failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async updateInvitationStatus(
        invitationId: number,
        accepted: boolean
    ): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const status = accepted ? "accepted" : "declined";

            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE teamInvitations
                SET status = ?,
                    respondedAt = NOW()
                WHERE id = ?
                  AND status = 'pending'
                `,
                [status, invitationId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamService", "updateInvitationStatus failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async deleteMember(
        teamId: number,
        userId: number
    ): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM teamMembers
                WHERE teamId = ?
                  AND userId = ?
                `,
                [teamId, userId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamService", "deleteMember failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async changeCaptain(
        teamId: number,
        currentCaptainId: number,
        newCaptainId: number
    ): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            await res.conn.beginTransaction();

            const [oldCaptainResult] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE teamMembers
                SET role = 'member'
                WHERE teamId = ?
                  AND userId = ?
                  AND role = 'captain'
                `,
                [teamId, currentCaptainId]
            );

            const [newCaptainResult] = await res.conn.execute<ResultSetHeader>(
                `
                UPDATE teamMembers
                SET role = 'captain'
                WHERE teamId = ?
                  AND userId = ?
                `,
                [teamId, newCaptainId]
            );

            if (
                oldCaptainResult.affectedRows === 0 ||
                newCaptainResult.affectedRows === 0
            ) {
                await res.conn.rollback();
                return false;
            }

            await res.conn.commit();
            return true;
        } catch (err) {
            await res.conn.rollback();
            this.logger.error("TeamService", "changeCaptain failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }
}