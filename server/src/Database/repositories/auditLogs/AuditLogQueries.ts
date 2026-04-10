import { RowDataPacket } from "mysql2";
import AuditLog from "../../../Domain/models/AuditLog"
import IAuditLogQueries from "../../../Domain/repositories/auditLog/IAuditLogQueries"
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService"
import { DbManager } from "../../connection/DbConnectionPool"

export default class AuditLogQueries implements IAuditLogQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ){}

    private map(r: RowDataPacket): AuditLog {
        return new AuditLog(
            r.id,
            r.user_id,
            r.action,
            r.entity,
            r.entity_id,
            r.details ? JSON.parse(JSON.stringify(r.details)) : null,
            r.ip_address,
            new Date(r.created_at)
        );
    }

    async findById(id: number): Promise<AuditLog> {
        const res = await this.db.getReadConnection();
        
        if (!res) return new AuditLog();
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM audit_logs WHERE id = ?`, [id]
            );
            return rows.length > 0 ? this.map(rows[0]) : new AuditLog();
        } 
        catch (err) {
            this.logger.error("AuditLogQueries", "findById failed", err);
            return new AuditLog();
        } 
        finally {
            res.conn.release(); 
        }
    }

    async findAll(): Promise<AuditLog[]> {
        const res = await this.db.getReadConnection();
        
        if (!res) return [];
        
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT * FROM audit_logs`, []
            );
            return rows.map((r) => this.map(r));
        } 
        catch (err) {
            this.logger.error("AuditLogQueries", "findAll failed", err);
            return [];
        } 
        finally {
            res.conn.release(); 
        }    
    }
}