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
        const res = await this.db.getWriteConnection();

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
        const res = await this.db.getWriteConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.query<RowDataPacket[]>(
                `
                SELECT *
                FROM auditLogs
                ORDER BY createdAt DESC
                `
            );

            return rows.map((r: RowDataPacket) => this.map(r));
        } catch (err) {
            this.logger.error("AuditLogQueries", "findAll failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    async findPage(limit: number, offset: number): Promise<AuditLog[]> {
        const res = await this.db.getWriteConnection();

        if (!res) return [];

        const safeLimit = Number.isFinite(Number(limit)) && Number(limit) > 0
            ? Math.min(Math.trunc(Number(limit)), 100)
            : 20;

        const safeOffset = Number.isFinite(Number(offset)) && Number(offset) >= 0
            ? Math.trunc(Number(offset))
            : 0;

        try {
            const [rows] = await res.conn.query<RowDataPacket[]>(
                `
                SELECT *
                FROM auditLogs
                ORDER BY createdAt DESC
                LIMIT ${safeLimit} OFFSET ${safeOffset}
                `
            );

            return rows.map((r: RowDataPacket) => this.map(r));
        } catch (err) {
            this.logger.error("AuditLogQueries", "findPage failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    async countAll(): Promise<number> {
        const res = await this.db.getWriteConnection();

        if (!res) return 0;

        try {
            const [rows] = await res.conn.query<RowDataPacket[]>(
                `
                SELECT COUNT(*) AS count
                FROM auditLogs
                `
            );

            return Number(rows[0]?.count ?? 0);
        } catch (err) {
            this.logger.error("AuditLogQueries", "countAll failed", err);
            return 0;
        } finally {
            res.conn.release();
        }
    }
}