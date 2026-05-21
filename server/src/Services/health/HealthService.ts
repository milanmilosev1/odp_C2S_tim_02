import { RowDataPacket } from "mysql2";
import IHealthService, {
    ApiHealthStatus,
    HealthStatus
} from "../../Domain/services/health/IHealthService";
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
        const readNode = await this.checkDatabaseNode(
            "read-db",
            "localhost",
            3306,
            "read"
        );

        const writeNode = await this.checkDatabaseNode(
            "write-db",
            "localhost",
            3306,
            "write"
        );

        return [readNode, writeNode];
    }

    async checkApis(): Promise<ApiHealthStatus> {
        const start = Date.now();

        return {
            status: "OK",
            timestamp: new Date(),
            latencyMs: Date.now() - start,
            message: "API is running"
        };
    }

    private async checkDatabaseNode(
        name: string,
        host: string,
        port: number,
        type: "read" | "write"
    ): Promise<DbNode> {
        const dbNode = new DbNode(name, host, port);
        dbNode.lastCheck = new Date();

        const res =
            type === "read"
                ? await this.db.getReadConnection()
                : await this.db.getWriteConnection();

        if (!res) {
            dbNode.status = NodeStatus.OFFLINE;
            dbNode.failedWrites++;
            return dbNode;
        }

        try {
            const [rows] = await this.withTimeout(
                res.conn.execute<RowDataPacket[]>(`SELECT 1 AS health`),
                HEALTH_CHECK_TIMEOUT
            );

            if (!rows || rows.length === 0) {
                dbNode.status = NodeStatus.DEGRADED;
                dbNode.failedWrites++;
                return dbNode;
            }

            dbNode.status = NodeStatus.HEALTHY;
            dbNode.successfulWrites++;
            return dbNode;
        } catch (err) {
            this.logger.error(
                "HealthService",
                `${name} health check failed`,
                err
            );

            dbNode.status = NodeStatus.DEGRADED;
            dbNode.failedWrites++;
            return dbNode;
        } finally {
            res.conn.release();
        }
    }

    private withTimeout<T>(
        promise: Promise<T>,
        timeoutMs: number
    ): Promise<T> {
        return Promise.race([
            promise,
            new Promise<T>((_, reject) =>
                setTimeout(
                    () => reject(new Error("Health check timeout")),
                    timeoutMs
                )
            )
        ]);
    }
}