import { ResultSetHeader } from "mysql2";
import CreateAuditLogDto from "../../../Domain/DTOs/auditLog/CreateAuditLogDto";
import AuditLog from "../../../Domain/models/AuditLog";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import IAuditLogCommands from "../../../Domain/repositories/auditLog/IAuditLogCommands";

export default class AuditLogCommands implements IAuditLogCommands {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async create(log: CreateAuditLogDto): Promise<AuditLog> {
        const res = await this.db.getWriteConnection();

        if (!res) return new AuditLog();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                INSERT INTO auditLogs
                    (userId, action, entity, entityId, details, ipAddress)
                VALUES
                    (?, ?, ?, ?, ?, ?)
                `,
                [
                    log.userId,
                    log.action,
                    log.entity,
                    log.entityId,
                    log.details ? JSON.stringify(log.details) : JSON.stringify(''),
                    log.ipAddress
                ]
            );

            if (result.insertId === 0) {
                return new AuditLog();
            }

            return new AuditLog(
                result.insertId,
                log.userId,
                log.action,
                log.entity,
                log.entityId,
                log.details,
                log.ipAddress,
                new Date()
            );
        } catch (err) {
            this.logger.error("AuditLogCommands", "create failed", err instanceof Error ? err : String(err));
            return new AuditLog();
        } finally {
            res.conn.release();
        }
    }

    async delete(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `
                DELETE FROM auditLogs
                WHERE id = ?
                `,
                [id]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("AuditLogCommands", "delete failed", err instanceof Error ? err : String(err));
            return false;
        } finally {
            res.conn.release();
        }
    }
}