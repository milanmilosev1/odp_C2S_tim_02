import { RowDataPacket } from "mysql2";
import IHealthService, { ApiHealthStatus, HealthStatus } from "../../Domain/services/health/IHealthService";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../Database/connection/DbConnectionPool";
import { DbNode } from "../../Domain/models/DbNode";
import { NodeStatus } from "../../Domain/enums/NodeStatus";
import { HEALTH_CHECK_TIMEOUT } from "../../Domain/constants/Constants";

export default class HealthService implements IHealthService {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async checkHealth(): Promise<HealthStatus> {
        return {
            status: "OK",
            timestamp: new Date(),
            message: "Server is running"
        };
    }

    async checkDatabase(): Promise<DbNode[]> {
        const dbNode = new DbNode("main-db", "localhost", 3306);
        const res = await this.db.getReadConnection();

        dbNode.lastCheck = new Date();

        if (!res) {
            dbNode.status = NodeStatus.OFFLINE;
            dbNode.failedWrites++;

            return [dbNode];
        }

        try {
            await this.withTimeout(
                res.conn.execute<RowDataPacket[]>(`SELECT 1 AS health`),
                HEALTH_CHECK_TIMEOUT
            );

            dbNode.status = NodeStatus.HEALTHY;
            dbNode.successfulWrites++;

            return [dbNode];
        } catch (err) {
            this.logger.error("HealthService", "checkDatabase failed", err);

            dbNode.status = NodeStatus.DEGRADED;
            dbNode.failedWrites++;

            return [dbNode];
        } finally {
            res.conn.release();
        }
    }

    async checkApis(): Promise<ApiHealthStatus> {
        const start = Date.now();

        try {
            return {
                status: "OK",
                timestamp: new Date(),
                latencyMs: Date.now() - start,
                message: "API is running"
            };
        } catch (err) {
            this.logger.error("HealthService", "checkApis failed", err);

            return {
                status: "ERROR",
                timestamp: new Date(),
                latencyMs: Date.now() - start,
                message: "API health check failed"
            };
        }
    }

    private withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
        return Promise.race([
            promise,
            new Promise<T>((_, reject) =>
                setTimeout(() => reject(new Error("Health check timeout")), timeoutMs)
            )
        ]);
    }
}