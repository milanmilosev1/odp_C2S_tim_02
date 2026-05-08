export default interface IHealthQueries {
    healthCheck(): Promise<boolean>;

    checkDatabase(): Promise<boolean>;

    checkApis(): Promise<boolean>;
}