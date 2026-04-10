import { ResultSetHeader, RowDataPacket } from "mysql2";
import CreateAuditLogDto from "../../../Domain/DTOs/auditLog/CreateAuditLogDto";
import AuditLog from "../../../Domain/models/AuditLog";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import IAuditLogCommands from "../../../Domain/repositories/auditLog/IAuditLogCommands";

export default class AuditLogCommands implements IAuditLogCommands {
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

    async create(log: CreateAuditLogDto): Promise<AuditLog> {
        const res = await this.db.getWriteConnection();
        
        if (!res) return new AuditLog();
        
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO auditLogs (userId, action, entity, entityId, details, ipAddress) VALUES (?, ?, ?, ?, ?, ?)`,
                [log.userId, log.action, log.entity, log.entityId, JSON.stringify(log.details), log.ipAddress]
            );
            return result.affectedRows > 0 ? new AuditLog(result.insertId,
                log.userId,
                log.action, 
                log.entity, 
                log.entityId, 
                log.details, 
                log.ipAddress, 
                new Date()) : new AuditLog();
        } 
        catch (err) {
            this.logger.error("AuditLogCommands", "create failed", err);
            return new AuditLog();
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
                `DELETE FROM audit_logs WHERE id = ?`, [id]
            );
            return result.affectedRows > 0;
        } 
        catch (err) {
            this.logger.error("AuditLogCommands", "delete failed", err);
            return false;
        } 
        finally {
            res.conn.release(); 
        }
    }
}