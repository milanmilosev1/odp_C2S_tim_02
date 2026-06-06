import type { CreateTournamentDto } from "../../models/tournament/CreateTournamentDto";
import type { Registration, Tournament, TournamentDetails } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default interface ITournamentsAPIService{
    getAll(): Promise<ApiResponse<Tournament[]>>;
    getTournamnentDetails(tournmanetId: number): Promise<ApiResponse<TournamentDetails>>;
    createTournament(tournament: CreateTournamentDto): Promise<ApiResponse<Tournament>>;
    //TODO: Change to update enum
    updateTournamentInfo(tournamentId: number, updated: Tournament): Promise<ApiResponse<Tournament>>;
    deleteTournament(tournamentId: number): Promise<ApiResponse<boolean>>;
    registerTeamToTournament(
        tournamentId: number,
        teamId: number,
        roster?: { playerIds: number[]; substituteUserId?: number | null }
    ): Promise<ApiResponse<Registration>>;
    deregisterTeamFromTournament(tournamentId: number, teamId: number): Promise<ApiResponse<Tournament>>;
    confirmRegistration(tournamentId: number, teamId: number, accepted?: boolean): Promise<ApiResponse<Tournament>>;
    generateBracket(tournamentId: number): Promise<ApiResponse<Tournament>>;
    addTournamentToWatchList(tournamentId: number, userId: number): Promise<ApiResponse<Tournament>>;
    removeTournamentFromWatchList(tournamentId: number, userId: number): Promise<ApiResponse<Tournament>>;
    getWatchedTournaments(userId: number): Promise<ApiResponse<Tournament[]>>;

}  
