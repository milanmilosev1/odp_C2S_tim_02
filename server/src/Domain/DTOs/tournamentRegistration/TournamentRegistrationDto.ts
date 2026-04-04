import { TournamentRegistrationStatus } from "../../enums/TournamentRegistrationStatus";

export default class TournamentRegistrationDto {
    public constructor(
       public tournamentId: number = 0,
       public teamId: number = 0,
       public registeredAt: Date = new Date(),
       public status: TournamentRegistrationStatus = TournamentRegistrationStatus.PENDING
    ) { }
}