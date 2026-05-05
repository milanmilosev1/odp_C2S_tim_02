import TournamentRegistrationDto from "../../DTOs/tournamentRegistration/TournamentRegistrationDto";
import { TournamentRegistrationStatus } from "../../enums/TournamentRegistrationStatus";
import TournamentRegistration from "../../models/TournamentRegistration";

export default interface ITournamentRegistrationsQueries{
    findById(tournamentId: number, teamId: number): Promise<TournamentRegistration>;
    findAll(): Promise<TournamentRegistration[]>;
    findByTournamentId(tournamentId: number): Promise<TournamentRegistration[]>;
    findByTeamId(teamId: number): Promise<TournamentRegistration[]>;
    findByStatus(status: TournamentRegistrationStatus): Promise<TournamentRegistration[]>;
}