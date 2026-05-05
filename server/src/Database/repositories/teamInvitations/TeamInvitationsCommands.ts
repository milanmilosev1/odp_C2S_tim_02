import { ResultSetHeader } from "mysql2";
import TeamInvitationDto from "../../../Domain/DTOs/teamInvitation/TeamInvitationDto";
import TeamInvitation from "../../../Domain/models/TeamInvitation";
import ITeamInvitationCommands from "../../../Domain/repositories/teamInvitation/ITeamInvitationCommands";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export default class TeamInvitationsCommands implements ITeamInvitationCommands{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }
    
    async create(teamInvitation: TeamInvitationDto): Promise<TeamInvitation> {
        const res = await this.db.getWriteConnection();

        if (!res) return new TeamInvitation();
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO teamInvitations (teamId,inviterId,inviteeId,status,respondedAt) VALUES (?, ?, ?, ?, ?)`,
                [teamInvitation.teamId, teamInvitation.inviterId, teamInvitation.inviteeId, teamInvitation.status, teamInvitation.respondedAt]
            );

            if (result.insertId === 0)
                return new TeamInvitation();

            return new TeamInvitation(result.insertId, teamInvitation.teamId, teamInvitation.inviterId, teamInvitation.inviteeId, teamInvitation.status, teamInvitation.respondedAt);
        } 
        catch (err) {
            this.logger.error("TeamInvitationsRepository", "create failed", err);
            return new TeamInvitation();
        } 
        finally {
            res.conn.release();
        }
    }
    async update(teamInvitation:TeamInvitation): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE teamInvitations SET teamId = ?, inviterId = ?, inviteeId = ?, status = ?, respondedAt = ? WHERE id = ?`,
                [teamInvitation.teamId, teamInvitation.inviterId, teamInvitation.inviteeId, teamInvitation.status, teamInvitation.respondedAt, teamInvitation.id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("TeamInvitationsRepository", "update failed", err);
            return false;
        } 
        finally { 
            res.conn.release(); 
        }
    }

    async delete(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if(!res) return false;

        try{
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM teamInvitations WHERE id = ?`
                [id]
            );
            return result.affectedRows > 0;
        }
        catch (err){
            this.logger.error("TeamInvitationsRepository", "Deletion failed", err);
            return false;
        }
        finally{
            res.conn.release();
        }
    }
}

