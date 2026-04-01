import { RowDataPacket, ResultSetHeader } from "mysql2";
import GameDto from "../../../Domain/DTOs/game/GameDto";
import Game from "../../../Domain/models/Game";
import Team from "../../../Domain/models/Team";
import ITeamRepository from "../../../Domain/repositories/teams/ITeamRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import TeamDto from "../../../Domain/DTOs/team/TeamDto";

export default class TeamsRepository implements ITeamRepository{
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }
    
    private map(r: RowDataPacket): Team {
        return new Team(r.id,
            r.name,
            r.tag,
            r.logo,
            r.description, 
            r.gameId, 
            new Date(r.createdAt));
    }

    async create(team: TeamDto): Promise<Team> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Team();
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO teams (name, tag, logo, description, gameId) VALUES (?, ?, ?, ?, ?)`,
                [team.name,team.tag,team.logo,team.description,team.gameId]
            );

            if (result.insertId === 0)
                return new Team();

            return new Team(result.insertId, team.name, team.tag, team.logo, team.description, team.gameId);
        } 
        catch (err) {
            this.logger.error("TeamRepository", "create failed", err);
            return new Team();
        } 
        finally {
            res.conn.release();
        }
    }

    async findById(id: number): Promise<Team> {
        const res = await this.db.getReadConnection();

        if (!res) return new Team();
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM teams WHERE id = ?`, [id]
            );
            return rows.length > 0 ? this.map(rows[0]) : new Team();
        } 
        catch (err) {
            this.logger.error("TeamsRepository", "findById failed", err);
            return new Team();
        } 
        finally {
            res.conn.release(); 
        }
    }

    async findByName(name: string): Promise<Team> {
        const res = await this.db.getReadConnection();

        if (!res)
            return new Team();
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM teams WHERE name = ?`, [name]);

            return rows.length > 0 ? this.map(rows[0]) : new Team();
        }
        catch (err) {
            this.logger.error("TeamsRepository", "findByName failed", err);
            return new Team();
        }
        finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<Team[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM teams ORDER BY id ASC`);
            
            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TeamsRepository", "findAll failed", err);
            return [];
        } 
        finally { 
            res.conn.release(); 
        }
    }

    async update(team: Team): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE teams SET name = ?, tag = ?, logo = ?, description = ? , gameId = ?  WHERE id = ?`,
                [team.name, team.tag, team.tag, team.description, team.gameId, team.id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("TeamsRepository", "update failed", err);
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
                `DELETE FROM teams WHERE id = ?`
                [id]
            );
            return result.affectedRows > 0;
        }
        catch (err){
            this.logger.error("TeamsRepository", "Deletion failed", err);
            return false;
        }
        finally{
            res.conn.release();
        }
    }
}