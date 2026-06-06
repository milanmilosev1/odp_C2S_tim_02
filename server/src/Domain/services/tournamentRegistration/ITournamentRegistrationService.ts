import TournamentRegistration from "../../models/TournamentRegistration";
import { TournamentRegistrationStatus } from "../../enums/TournamentRegistrationStatus";

export default interface ITournamentRegistrationService {
    registerTeam(
        tournamentId: number,
        teamId: number,
        userId: number,
        playerIds?: number[],
        substituteUserId?: number | null
    ): Promise<TournamentRegistration>;
    deregisterTeam(tournamentId: number, teamId: number, userId: number): Promise<boolean>;
    updateRegistrationStatus(tournamentId: number,teamId: number,status: TournamentRegistrationStatus): Promise<boolean>;
}
