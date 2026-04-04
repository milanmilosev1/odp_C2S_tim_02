import { ResultSetHeader, RowDataPacket } from "mysql2";
import TournamentDto from "../../../Domain/DTOs/tournament/TournamentDto";
import { TournamentStatus } from "../../../Domain/enums/TournamentStatus";
import { Tournament } from "../../../Domain/models/Tournament";
import ITournaments from "../../../Domain/repositories/tournaments/ITournaments";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { TournamentFormat } from "../../../Domain/enums/TournamentFormat";

export class TournamentRepository implements ITournaments {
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

    async create(tournament: TournamentDto): Promise<Tournament> {
        const res = await this.db.getWriteConnection();

        if (!res) return new Tournament();
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO tournaments (name, gameId, format, maxTeams, minTeamSize, 
                prizePool, registrationDeadline, startDate, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [tournament.name, tournament.gameId, tournament.format, tournament.maxTeams, 
                tournament.minTeamSize, tournament.prizePool, tournament.registrationDeadline, 
                tournament.startDate, tournament.status]
            );

            if (result.insertId === 0)
                return new Tournament();

            return new Tournament(result.insertId, tournament.name, tournament.gameId, tournament.format, tournament.maxTeams, tournament.minTeamSize, tournament.prizePool, tournament.registrationDeadline, tournament.startDate, tournament.status);
        } 
        catch (err) {
            this.logger.error("TournamentsRepository", "create failed", err);
            return new Tournament();
        } 
        finally {
            res.conn.release();
        }
    }

    async update(tournament: Tournament): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
               `UPDATE tournaments SET name = ?, gameId = ?, format = ?, maxTeams = ?, minTeamSize = ?, 
                prizePool = ?, registrationDeadline = ?, startDate = ?, status = ?
                WHERE id = ?`,
                [tournament.name, tournament.gameId, tournament.format, tournament.maxTeams, 
                tournament.minTeamSize, tournament.prizePool, tournament.registrationDeadline, 
                tournament.startDate, tournament.status, tournament.id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("TournamentsRepository", "update failed", err);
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
                `DELETE FROM tournaments WHERE id = ?`
                [id]
            );
            return result.affectedRows > 0;
        }
        catch (err){
            this.logger.error("TournamentsRepository", "Deletion failed", err);
            return false;
        }
        finally{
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

    