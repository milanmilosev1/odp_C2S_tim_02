import TournamentRegistration from "../../models/TournamentRegistration";
import { TournamentRegistrationStatus } from "../../enums/TournamentRegistrationStatus";

export default interface ITournamentRegistrationService{
    registerTeam(tournamentId : number,teamID : number) : Promise<TournamentRegistration>;
    deregisterTeam(tournamentId : number, teamID : number) : Promise<boolean>;
    updateRegistrationStatus(tournamentId : number, teamID : number, status : TournamentRegistrationStatus) : Promise<boolean>;
}