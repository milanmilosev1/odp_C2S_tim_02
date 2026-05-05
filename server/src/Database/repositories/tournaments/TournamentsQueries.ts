import {  RowDataPacket } from "mysql2";
import { TournamentStatus } from "../../../Domain/enums/TournamentStatus";
import { Tournament } from "../../../Domain/models/Tournament";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { TournamentFormat } from "../../../Domain/enums/TournamentFormat";
import ITournamentsQueries from "../../../Domain/repositories/tournaments/ITournamentsQueries";

export class TournamentsQueries implements ITournamentsQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): Tournament {
    return new Tournament(r.id, 
                          r.name,
                          r.gameId,  
                          r.format as TournamentFormat, 
                          r.maxTeams,
                          r.minTeamSize,
                          r.prizePool,
                          r.registrationDeadline,
                          r.startDate,
                          r.status as TournamentStatus,
                          new Date(r.createdAt));
    }


    async findById(id: number): Promise<Tournament> {
         const res = await this.db.getReadConnection();
        
                if (!res) return new Tournament();
                
                try {
                    const [rows] = await res.conn.execute<RowDataPacket[]>(
                        `SELECT * FROM tournaments WHERE id = ?`, [id]
                    );
                    return rows.length > 0 ? this.map(rows[0]) : new Tournament();
                } 
                catch (err) {
                    this.logger.error("TournamentsRepository", "findById failed", err);
                    return new Tournament();
                } 
                finally {
                    res.conn.release(); 
                }
    }

    async findByName(name: string): Promise<Tournament> {
        const res = await this.db.getReadConnection();
        
        if (!res)
            return new Tournament();
                
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                  `SELECT * FROM tournaments WHERE name = ?`, [name]);
        
                return rows.length > 0 ? this.map(rows[0]) : new Tournament();
            }
            catch (err) {
                this.logger.error("TournamentsRepository", "findByName failed", err);
                return new Tournament();
            }
            finally {
                res.conn.release();
            }
    }

    async findAll(): Promise<Tournament[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM tournaments ORDER BY id ASC`);
            
            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TournamentsRepository", "findAll failed", err);
            return [];
        } 
        finally { 
            res.conn.release(); 
        }
    }
    async findByStatus(status: TournamentStatus): Promise<Tournament[]> {
         const res = await this.db.getReadConnection();
        
                if (!res) return [];
                
                try {
                    const [rows] = await res.conn.execute<RowDataPacket[]>(
                        `SELECT * FROM tournaments WHERE status = ?`, [status]
                    );
                    return rows.map((row) => this.map(row));
                } 
                catch (err) {
                    this.logger.error("TournamentsRepository", "findByStatus failed", err);
                    return [];
                } 
                finally {
                    res.conn.release(); 
                }
    }

    async findByGameId(gameId: number): Promise<Tournament[]> {
         const res = await this.db.getReadConnection();
        
                if (!res) return [];
                
                try {
                    const [rows] = await res.conn.execute<RowDataPacket[]>(
                        `SELECT * FROM tournaments WHERE gameId = ?`, [gameId]
                    );
                    return rows.map((row) => this.map(row) );
                } 
                catch (err) {
                    this.logger.error("TournamentsRepository", "findByGameId failed", err);
                    return [];
                } 
                finally {
                    res.conn.release(); 
                }
    }

}

    