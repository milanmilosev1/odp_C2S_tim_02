import type { Match, MatchPlayer } from "../../types/admin/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default interface IMatchesAPIServices{
    getAllByTournamentId(tournamentId: number): Promise<ApiResponse<Match[]>>;
    getMatchDetails(matchId: number): Promise<ApiResponse<Match>>;
    getPlayersByMatchId(matchId: number): Promise<ApiResponse<MatchPlayer[]>>;
    updateMatchScore(matchId: number, score: string): Promise<ApiResponse<Match>>;
    updateMatchSchedule(matchId: number, scheduledAt: string): Promise<ApiResponse<void>>;
    addPlayerToMatch(matchId: number, userId: number, teamId: number): Promise<ApiResponse<MatchPlayer>>;
    addPlayersToMatch(players: MatchPlayer[], matchId: number): Promise<ApiResponse<MatchPlayer[]>>;
    updatePerformanceNotes(userId: number, matchId: number, notes: string): Promise<ApiResponse<MatchPlayer>>;
    removePlayerFromMatch(player: MatchPlayer): Promise<ApiResponse<MatchPlayer>>;
    getLiveMatchesForUser(): Promise<ApiResponse<Match[]>>;
}
