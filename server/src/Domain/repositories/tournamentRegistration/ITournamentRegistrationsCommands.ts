import TournamentRegistrationDto from "../../DTOs/tournamentRegistration/TournamentRegistrationDto";
import { TournamentRegistrationStatus } from "../../enums/TournamentRegistrationStatus";
import TournamentRegistration from "../../models/TournamentRegistration";


export default interface ITournamentRegistrationsCommands {
    create(registration: TournamentRegistrationDto): Promise<TournamentRegistration>;
    update(registration: TournamentRegistration): Promise<boolean>;
    delete(tournamentId: number, teamId: number): Promise<boolean>;
}