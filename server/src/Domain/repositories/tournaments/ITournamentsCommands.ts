import TournamentDto from "../../DTOs/tournament/TournamentDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { Tournament } from "../../models/Tournament";

export default interface ITournamentsCommands {
    create(tournament: TournamentDto): Promise<Tournament>;
    update(tournament: Tournament): Promise<boolean>;
    delete(id: number): Promise<boolean>;
    register(teamId: number, tournamentId: number): Promise<boolean>;
    deregister(teamId: number, tournamentId: number): Promise<boolean>;
    confirmRegistration(teamId: number,tournamentId: number,accepted: boolean): Promise<boolean>;
    generateBracket(tournamentId: number): Promise<boolean>;
    addToWatchlist(tournamentId: number): Promise<boolean>;
    removeFromWatchlist(tournamentId: number): Promise<boolean>;
   
}