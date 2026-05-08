import { IHealthService } from "../../Domain/services/health/IHealthService";
import IHealthQueries from "../../Domain/repositories/health/IHealthQueries";

export default class HealthService implements IHealthService {

    public constructor(
        private readonly healthQueries: IHealthQueries
    ) {}

    async healthCheck(): Promise<boolean> {
        return await this.healthQueries.healthCheck();
    }

    async checkDatabase(): Promise<boolean> {
        return await this.healthQueries.checkDatabase();
    }

    async checkApis(): Promise<boolean> {
        return await this.healthQueries.checkApis();
    }
}