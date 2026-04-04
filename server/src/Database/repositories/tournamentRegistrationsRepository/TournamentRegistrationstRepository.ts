import { ResultSetHeader, RowDataPacket } from "mysql2";
import TournamentRegistrationDto from "../../../Domain/DTOs/tournamentRegistration/TournamentRegistrationDto";
import { TournamentRegistrationStatus } from "../../../Domain/enums/TournamentRegistrationStatus";
import TournamentRegistration from "../../../Domain/models/TournamentRegistration";
import ITournamentRegistrationsRepository from "../../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import Game from "../../../Domain/models/Game";

export default class TournamentRegistrationsRepository implements ITournamentRegistrationsRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }

     private map(r: RowDataPacket): TournamentRegistration {
        return new TournamentRegistration(r.tournamentId,
                                          r.teamId,
                                          new Date(r.registeredAt),
                                          r.status as TournamentRegistrationStatus,
                                          r.seed);
    }

    async create(registration: TournamentRegistrationDto): Promise<TournamentRegistration> {
        const res = await this.db.getWriteConnection();

        if (!res) return new TournamentRegistration();
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO tournamentRegistrations (tournamentId, teamId, registeredAt, status) VALUES (?, ?, ?, ?)`,
                [registration.tournamentId, registration.teamId, registration.registeredAt, registration.status]
            );

            if (result.insertId === 0)
                return new TournamentRegistration();

            return new TournamentRegistration(registration.tournamentId, registration.teamId, registration.registeredAt, registration.status);
        } 
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "create failed", err);
            return new TournamentRegistration();
        } 
        finally {
            res.conn.release();
        }
    }

    async update(registration: TournamentRegistration): Promise<boolean> {
       const res = await this.db.getWriteConnection();
        
       if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE tournamentRegistrations SET registeredAt = ?, status = ?, seed = ?
                 WHERE tournamentId = ? AND teamId = ?`,
                [registration.registeredAt, registration.status, registration.seed, registration.tournamentId, registration.teamId]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "update failed", err);
            return false;
        } 
        finally {
            res.conn.release();
        }
    }

    async delete(tournamentId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        
        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM tournamentRegistrations WHERE tournamentId = ? AND teamId = ?`,
                [tournamentId, teamId]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "delete failed", err);
            return false;
        } 
        finally {
            res.conn.release();
        }
    }

    async findById(tournamentId: number, teamId: number): Promise<TournamentRegistration> {
        const res = await this.db.getReadConnection();
        
        if (!res) return new TournamentRegistration();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM tournamentRegistrations WHERE tournamentId = ? AND teamId = ?`,
                [tournamentId, teamId]
            );
            return rows.length ? this.map(rows[0]) : new TournamentRegistration(tournamentId, teamId);
        } 
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "findById failed", err);
            throw err;
        } 
        finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();
       
        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM tournamentRegistrations ORDER BY tournamentId ASC, teamId ASC`
            );
            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "findAll failed", err);
            return [];
        } 
        finally {
            res.conn.release();
        }
    }

    async findByTournamentId(tournamentId: number): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();
        
        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM tournamentRegistrations WHERE tournamentId = ?`,
                [tournamentId]
            );
            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "findByTournamentId failed", err);
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByTeamId(teamId: number): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();
        
        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM tournamentRegistrations WHERE teamId = ?`,
                [teamId]
            );
        
            return rows.map((row) => this.map(row));
        } 
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "findByTeamId failed", err);
            return [];
        } 
        finally {
            res.conn.release();
        }
    }

    async findByStatus(status: TournamentRegistrationStatus): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();
        
        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM tournamentRegistrations WHERE status = ?`,
                [status]
            );
            return rows.map((row) => this.map(row));
        } 
        catch (err) {
            this.logger.error("TournamentRegistrationsRepository", "findByStatus failed", err);
            return [];
        } 
        finally {
            res.conn.release();
        }
    }
}

