export interface IHealthService {
    healthCheck(): Promise<boolean>;

    checkDatabase(): Promise<boolean>;

    checkApis(): Promise<boolean>;
}