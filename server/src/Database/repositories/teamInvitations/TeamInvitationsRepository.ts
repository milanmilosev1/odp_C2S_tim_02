import { RowDataPacket, ResultSetHeader } from "mysql2";
import GameDto from "../../../Domain/DTOs/game/GameDto";
import { GameGenres } from "../../../Domain/enums/GameGenres";
import Game from "../../../Domain/models/Game";
import ITeamInvitationRepository from "../../../Domain/repositories/teamInvitation.ts/ITeamInvitationRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import TeamInvitation from "../../../Domain/models/TeamInvitation";
import Team from "../../../Domain/models/Team";
import { TeamInvitationStatus } from "../../../Domain/enums/TeamInvitationStatus";
import TeamInvitationDto from "../../../Domain/DTOs/teamInvitation/TeamInvitationDto";

export default class TeamInvitationsRepository implements ITeamInvitationRepository{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }
    
    private map(r: RowDataPacket): TeamInvitation {
        return new TeamInvitation(r.id,
            r.teamId,
            r.inviterId,
            r.inviteeId,
            r.status as TeamInvitationStatus,  
            new Date(r.createdAt),
            new Date(r.respondedAt));
    }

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
}