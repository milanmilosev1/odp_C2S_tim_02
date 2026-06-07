import { ResultSetHeader, RowDataPacket } from "mysql2";
import TeamInvitation from "../../../Domain/models/TeamInvitation";
import ITeamInvitationCommands from "../../../Domain/repositories/teamInvitation/ITeamInvitationCommands";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { TeamInvitationStatus } from "../../../Domain/enums/TeamInvitationStatus";


export default class TeamInvitationsCommands implements ITeamInvitationCommands {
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
            r.respondedAt ? new Date(r.respondedAt) : undefined
        );
    }

    async create(teamInvitation: TeamInvitation): Promise<TeamInvitation> {
        const res = await this.db.getWriteConnection();

        if (!res) return new TeamInvitation();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO teamInvitations (teamId, inviterId, inviteeId, status, respondedAt, createdAt)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    teamInvitation.teamId,
                    teamInvitation.inviterId,
                    teamInvitation.inviteeId,
                    teamInvitation.status,
                    teamInvitation.respondedAt ?? Date.now(),
                    teamInvitation.createdAt ?? Date.now()
                ]
            );

            if (result.insertId === 0) return new TeamInvitation();

            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT id, teamId, inviterId, inviteeId, status, createdAt, respondedAt
                 FROM teamInvitations
                 WHERE id = ?`,
                [result.insertId]
            );

            return rows.length > 0 ? this.map(rows[0]) : new TeamInvitation();
        }
        catch (err) {
            this.logger.error("TeamInvitationsCommands", "create failed", err instanceof Error ? err : String(err));
            return new TeamInvitation();
        }
        finally {
            res.conn.release();
        }
    }

    async update(teamInvitation: TeamInvitation): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE teamInvitations
                 SET teamId = ?,
                     inviterId = ?,
                     inviteeId = ?,
                     status = ?,
                     respondedAt = ?
                 WHERE id = ?`,
                [
                    teamInvitation.teamId,
                    teamInvitation.inviterId,
                    teamInvitation.inviteeId,
                    teamInvitation.status,
                    teamInvitation.respondedAt,
                    teamInvitation.id
                ]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("TeamInvitationsCommands", "update failed", err instanceof Error ? err : String(err));
            return false;
        }
        finally {
            res.conn.release();
        }
    }

    async delete(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM teamInvitations WHERE id = ?`,
                [id]
            );

            return result.affectedRows > 0;
        }
        catch (err) {
            this.logger.error("TeamInvitationsCommands", "delete failed", err instanceof Error ? err : String(err));
            return false;
        }
        finally {
            res.conn.release();
        }
    }
}