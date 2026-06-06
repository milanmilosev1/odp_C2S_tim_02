import { RowDataPacket } from "mysql2";
import AuditLog from "../../../Domain/models/AuditLog";
import IAuditLogQueries, { TournamentRegistrationRoster } from "../../../Domain/repositories/auditLog/IAuditLogQueries";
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
            r.details ?? '',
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

    async findLatestTournamentRegistrationRoster(
        tournamentId: number,
        teamId: number
    ): Promise<TournamentRegistrationRoster | null> {
        const res = await this.db.getReadConnection();

        if (!res) return null;

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `
                SELECT details
                FROM auditLogs
                WHERE action = 'REGISTER_TEAM_FOR_TOURNAMENT'
                  AND entity = 'TournamentRegistration'
                  AND entityId = ?
                  AND CAST(JSON_UNQUOTE(JSON_EXTRACT(details, '$.teamId')) AS UNSIGNED) = ?
                ORDER BY createdAt DESC
                LIMIT 1
                `,
                [tournamentId, teamId]
            );

            if (rows.length === 0) {
                return null;
            }

            const details =
                typeof rows[0].details === "string"
                    ? JSON.parse(rows[0].details)
                    : rows[0].details;

            if (!Array.isArray(details?.playerIds)) {
                return null;
            }

            return {
                playerIds: details.playerIds.map(Number).filter((id: number) => Number.isInteger(id) && id > 0),
                substituteUserId:
                    details.substituteUserId === null || details.substituteUserId === undefined
                        ? null
                        : Number(details.substituteUserId)
            };
        } catch (err) {
            this.logger.error("AuditLogQueries", "findLatestTournamentRegistrationRoster failed", err);
            return null;
        } finally {
            res.conn.release();
        }
    }
}
