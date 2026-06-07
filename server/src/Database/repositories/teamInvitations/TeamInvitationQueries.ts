import { RowDataPacket } from "mysql2";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import TeamInvitation from "../../../Domain/models/TeamInvitation";
import { TeamInvitationStatus } from "../../../Domain/enums/TeamInvitationStatus";
import ITeamInvitationQueries from "../../../Domain/repositories/teamInvitation/ITeamInvitationQueries";

export default class TeamInvitationQueries implements ITeamInvitationQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }

    private map(r: RowDataPacket): TeamInvitation {
        return new TeamInvitation(
            r.id,
            r.teamId,
            r.inviterId,
            r.inviteeId,
            r.status as TeamInvitationStatus,
            new Date(r.createdAt),
            r.respondedAt ? new Date(r.respondedAt) : new Date()
        );
    }

    async findById(id: number): Promise<TeamInvitation> {
        const res = await this.db.getReadConnection();

        if (!res) return new TeamInvitation();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, teamId, inviterId, inviteeId, status, createdAt, respondedAt
                 FROM teamInvitations
                 WHERE id = ?`,
                [id]
            );

            return rows.length > 0 ? this.map(rows[0]) : new TeamInvitation();
        }
        catch (err) {
            this.logger.error("TeamInvitationQueries", "findById failed", err instanceof Error ? err : String(err));
            return new TeamInvitation();
        }
        finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<TeamInvitation[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, teamId, inviterId, inviteeId, status, createdAt, respondedAt
                 FROM teamInvitations
                 ORDER BY id ASC`
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamInvitationQueries", "findAll failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByStatus(status: TeamInvitationStatus): Promise<TeamInvitation[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, teamId, inviterId, inviteeId, status, createdAt, respondedAt
                 FROM teamInvitations
                 WHERE status = ?
                 ORDER BY id ASC`,
                [status]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamInvitationQueries", "findByStatus failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByTeamId(teamId: number): Promise<TeamInvitation[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, teamId, inviterId, inviteeId, status, createdAt, respondedAt
                 FROM teamInvitations
                 WHERE teamId = ?
                 ORDER BY createdAt DESC`,
                [teamId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamInvitationQueries", "findByTeamId failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByInviteeId(inviteeId: number): Promise<TeamInvitation[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, teamId, inviterId, inviteeId, status, createdAt, respondedAt
                 FROM teamInvitations
                 WHERE inviteeId = ?
                 ORDER BY createdAt DESC`,
                [inviteeId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamInvitationQueries", "findByInviteeId failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findPendingByTeamIdAndInviteeId(teamId: number, inviteeId: number): Promise<TeamInvitation> {
        const res = await this.db.getReadConnection();

        if (!res) return new TeamInvitation();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, teamId, inviterId, inviteeId, status, createdAt, respondedAt
                 FROM teamInvitations
                 WHERE teamId = ?
                   AND inviteeId = ?
                   AND status = ?
                 LIMIT 1`,
                [teamId, inviteeId, TeamInvitationStatus.PENDING]
            );

            return rows.length > 0 ? this.map(rows[0]) : new TeamInvitation();
        }
        catch (err) {
            this.logger.error("TeamInvitationQueries", "findPendingByTeamIdAndInviteeId failed", err instanceof Error ? err : String(err));
            return new TeamInvitation();
        }
        finally {
            res.conn.release();
        }
    }
}
