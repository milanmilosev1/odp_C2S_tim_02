import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { ApiResponse } from "../../types/response/ApiResponse";
import type IMatchesAPIServices from "./IMatchesAPIServices";
import type { Match, MatchPlayer } from "../../types/admin/types";

const BASE = import.meta.env.VITE_API_URL + "/matches";

const authHeader = () => {
    const token = readItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const matchApi : IMatchesAPIServices = {
    async getAllByTournamentId(tournamentId: number){
        return await axios.get<ApiResponse<Match[]>>(BASE + "/tournament/" + tournamentId, { headers: authHeader() })
            .then(r => r.data).catch(e => err(e, "Failed to fetch matches"));
    },

    async getMatchDetails(matchId: number){
        return await axios.get<ApiResponse<Match>>(BASE + "/" + matchId, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to fetch match details"));
    },

    async getPlayersByMatchId(matchId: number){
        return await axios.get<ApiResponse<MatchPlayer[]>>(BASE + "/" + matchId + "/players", {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to fetch match players"));
    },

    async updateMatchScore(matchId: number, score: string){
        return await axios.patch<ApiResponse<Match>>(BASE + "/" + matchId + "/result", 
            {score: score}, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to update match score"));
    },

    async addPlayersToMatch(players: MatchPlayer[], matchId: number){
        return await axios.post<ApiResponse<MatchPlayer[]>>(BASE + "/" + matchId + "/players",
            {players: players}, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to add players to match"));
    },

    async updatePerformanceNotes(userId: number, matchId: number, notes: string){
        return await axios.put<ApiResponse<MatchPlayer>>(BASE + "/" + matchId + "/players" + userId, 
            {performanceNotes: notes}, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to update performance notes"));
    },

    async removePlayerFromMatch(player: MatchPlayer){
        return await axios.delete<ApiResponse<MatchPlayer>>(BASE + "/" + player.matchId + "/players" + player.userId,
            {
                data: player,
                headers: authHeader()
            })
            .then(r => r.data).catch(e => err(e, "Failed to remove player from match"));
    },

    async getLiveMatchesForUser(): Promise<ApiResponse<Match[]>> {
        return await axios.get<ApiResponse<Match[]>>(BASE + "/user/live", { headers: authHeader() })
            .then(r => r.data).catch(e => err(e, "Failed to fetch live matches"));
    }
} 
