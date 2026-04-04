import { TournamentFormat } from "../enums/TournamentFormat";
import { TournamentStatus } from "../enums/TournamentStatus";

export class Tournament {
    constructor(
        public id: number = 0,
        public name: string = "",
        public gameId: number = 0,
        public format: TournamentFormat = TournamentFormat.SINGLE_ELIMINATION,
        public maxTeams: number = 0,
        public minTeamSize: number = 1,
        public prizePool: number = 0,
        public registrationDeadline: Date = new Date(),
        public startDate: Date = new Date(),
        public status: TournamentStatus = TournamentStatus.UPCOMING,
        public createdAt: Date = new Date()    
    ) {}
}