import { RowDataPacket} from "mysql2";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import TeamInvitation from "../../../Domain/models/TeamInvitation";
import { TeamInvitationStatus } from "../../../Domain/enums/TeamInvitationStatus";
import ITeamInvitationQueries from "../../../Domain/repositories/teamInvitation/ITeamInvitationQueries";

export default class TeamInvitationQueries implements ITeamInvitationQueries{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }
    async findByTeamId(teamId: number): Promise<TeamInvitation[]> {
    const res = await this.db.getReadConnection();

    if (!res) return [];

    try {
        const [rows] = await res.conn.execute<RowDataPacket[]>(
            `SELECT * FROM teamInvitations WHERE teamId = ? ORDER BY createdAt DESC`,
            [teamId]
        );

        return rows.map((r) => this.map(r));
    }
    catch (err) {
        this.logger.error("TeamInvitationRepository", "findByTeamId failed", err);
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
            `SELECT * FROM teamInvitations WHERE inviteeId = ? ORDER BY createdAt DESC`,
            [inviteeId]
        );

        return rows.map((r) => this.map(r));
    }
    catch (err) {
        this.logger.error("TeamInvitationRepository", "findByInviteId failed", err);
        return [];
    }
    finally {
        res.conn.release();
    }
}
    
    private map(r: RowDataPacket): TeamInvitation {
        return new TeamInvitation(r.id,
            r.teamId,
            r.inviterId,
            r.inviteeId,
            r.status as TeamInvitationStatus,  
            new Date(r.createdAt),
            new Date(r.respondedAt));
    }

   
    async findById(id: number): Promise<TeamInvitation> {
        const res = await this.db.getReadConnection();

        if (!res) return new TeamInvitation();
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM teamInvitations WHERE id = ?`, [id]
            );
            return rows.length > 0 ? this.map(rows[0]) : new TeamInvitation();
        } 
        catch (err) {
            this.logger.error("TeamInvitationsRepository", "findById failed", err);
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
                `SELECT * FROM teamInvitations ORDER BY id ASC`);
            
            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamInvitationsRepository", "findAll failed", err);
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
                `SELECT * FROM teamInvitations WHERE status = ? ORDER BY id ASC`,
                [status]
            );

            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("TeamInvitationsRepository", "findByStatus failed", err);
            return [];
        } 
        finally {
            res.conn.release();
        }
    }
    async findPendingByTeamIdAndInviteeId(
    teamId: number,
    inviteeId: number
): Promise<TeamInvitation> {
    const res = await this.db.getReadConnection();

    if (!res) return new TeamInvitation();

    try {
        const [rows] = await res.conn.execute<RowDataPacket[]>(
            `
            SELECT *
            FROM teamInvitations
            WHERE teamId = ?
              AND inviteeId = ?
              AND status = ?
            LIMIT 1
            `,
            [teamId, inviteeId, TeamInvitationStatus.PENDING]
        );

        return rows.length > 0 ? this.map(rows[0]) : new TeamInvitation();
    }
    catch (err) {
        this.logger.error(
            "TeamInvitationRepository",
            "findPendingByTeamIdAndInviteeId failed",
            err
        );
        return new TeamInvitation();
    }
    finally {
        res.conn.release();
    }
}
}