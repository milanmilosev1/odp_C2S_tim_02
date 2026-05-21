import TournamentRegistrationDto from "../../DTOs/tournamentRegistration/TournamentRegistrationDto";
import TournamentRegistration from "../../models/TournamentRegistration";

export default interface ITournamentRegistrationsCommands {
    create(registration: TournamentRegistration): Promise<TournamentRegistration>;
    update(registration: TournamentRegistration): Promise<boolean>;
    delete(tournamentId: number, teamId: number): Promise<boolean>;
}