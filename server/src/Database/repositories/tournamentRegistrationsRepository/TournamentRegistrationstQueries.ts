import {  RowDataPacket } from "mysql2";
import { TournamentRegistrationStatus } from "../../../Domain/enums/TournamentRegistrationStatus";
import TournamentRegistration from "../../../Domain/models/TournamentRegistration";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import ITournamentRegistrationsQueries from "../../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsQueries";

export default class TournamentRegistrationsQueries implements ITournamentRegistrationsQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) { }
    countByTournamentId(tournamentId: number): Promise<number> {
        throw new Error("Method not implemented.");
    }

     private map(r: RowDataPacket): TournamentRegistration {
        return new TournamentRegistration(r.tournamentId,
                                          r.teamId,
                                          new Date(r.registeredAt),
                                          r.status as TournamentRegistrationStatus,
                                          r.seed);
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

