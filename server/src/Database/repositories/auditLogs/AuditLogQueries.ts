import { RowDataPacket } from "mysql2";
import AuditLog from "../../../Domain/models/AuditLog";
import IAuditLogQueries from "../../../Domain/repositories/auditLog/IAuditLogQueries";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export default class AuditLogQueries implements IAuditLogQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): AuditLog {
        return new AuditLog(
            r.id,
            r.userId,
            r.action,
            r.entity,
            r.entityId,
            r.details ?? null,
            r.ipAddress,
            new Date(r.createdAt)
        );
    }

    async findById(id: number): Promise<AuditLog> {
        const res = await this.db.getReadConnection();

        if (!res) return new AuditLog();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM auditLogs
                WHERE id = ?
                `,
                [id]
            );

            return rows.length > 0 ? this.map(rows[0]) : new AuditLog();
        } catch (err) {
            this.logger.error("AuditLogQueries", "findById failed", err);
            return new AuditLog();
        } finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<AuditLog[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT *
                FROM auditLogs
                ORDER BY createdAt DESC
                `
            );

            return rows.map((r) => this.map(r));
        } catch (err) {
            this.logger.error("AuditLogQueries", "findAll failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }
}