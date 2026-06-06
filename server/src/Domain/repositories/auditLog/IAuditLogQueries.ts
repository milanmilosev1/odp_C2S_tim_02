import AuditLog from "../../models/AuditLog";

export type TournamentRegistrationRoster = {
    playerIds: number[];
    substituteUserId: number | null;
};

export default interface IAuditLogQueries {
    findById(id: number): Promise<AuditLog>;
    findAll(): Promise<AuditLog[]>;
    findPage(limit: number, offset: number): Promise<AuditLog[]>;
    countAll(): Promise<number>;
    findLatestTournamentRegistrationRoster(
        tournamentId: number,
        teamId: number
    ): Promise<TournamentRegistrationRoster | null>;
}
