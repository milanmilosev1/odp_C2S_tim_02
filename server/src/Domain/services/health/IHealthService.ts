import { DbNode }  from "../../models/DbNode";

export interface HealthStatus {
    status: "OK" | "ERROR";
    timestamp: Date;
    message: string;
}

export interface ApiHealthStatus {
    status: "OK" | "ERROR";
    timestamp: Date;
    latencyMs: number;
    message: string;
}

export default interface IHealthService {
    checkHealth(): Promise<HealthStatus>;
    checkDatabase(): Promise<DbNode[]>;
    checkApis(): Promise<ApiHealthStatus>;
}
