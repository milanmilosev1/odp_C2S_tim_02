import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type ITournametsAPIService from "./ITournamentsAPIService";
import type { Tournament } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";
import type { CreateTournamentDto } from "../../models/tournament/CreateTournamentDto";

const BASE = import.meta.env.VITE_API_URL + "/tournaments";

const authHeader = () => {
    const token = readItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const tournametsApi: ITournametsAPIService = {
    async getAll(): Promise<ApiResponse<Tournament[]>> {
        return await axios.get<ApiResponse<Tournament[]>>(BASE + "/")
            .then(r => r.data).catch(e => err(e, "Failed to load tournaments"));
    },
    async getTournamnentDetails(tournmanetId: number) {
        return await axios.get<ApiResponse<Tournament>>(BASE + "/" + tournmanetId)
            .then(r => r.data).catch(e => err(e, "Failed to fetch tournament details"));
    },
    async createTournament(tournament: CreateTournamentDto){
        console.log("Creating tournament\nName: ", tournament.name);
        return await axios.post<ApiResponse<Tournament>>(BASE + "/", 
            tournament, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to create tournament"))
    },
    async updateTournamentInfo(tournamentId: number, updated: Tournament){
        return await axios.put<ApiResponse<Tournament>>(BASE + "/" + tournamentId,
            updated, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to update tournament info"));
    },
    async deleteTournament(tournamentId: number){
        return await axios.delete<ApiResponse<boolean>>(BASE + "/" + tournamentId, 
            {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to delete tournament"));
    },
    async registerTeamToTournament(tournamentId: number, teamId: number){
        return await axios.post<ApiResponse<Tournament>>(BASE + "/" + tournamentId + "/register",
            {teamId: teamId}, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to register team to tournament"));
    },
    async deregisterTeamFromTournament(tournamentId: number, teamId: number){
        return await axios.delete<ApiResponse<Tournament>>(BASE + `/${tournamentId}/register/${teamId}`,
            {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to deregister team to tournament"));
    },
    async generateBracket(tournamentId: number){
        return await axios.post<ApiResponse<Tournament>>(BASE + `/${tournamentId}/generate-bracket`,
            {tournamentId: tournamentId}, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to generate bracket"));
    },
    async addTournamentToWatchList(tournamentId: number, userId: number){
        return await axios.post<ApiResponse<Tournament>>(BASE + `${tournamentId}/watch`,
            {
                tournamentId: tournamentId,
                userId: userId
            },
            {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to add tournament to watchlist"));
    },
    async removeTournamentFromWatchList(tournamentId: number, userId: number){
        return await axios.delete<ApiResponse<Tournament>>(BASE + `${tournamentId}/watch`,
            {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to remove tournament from watchlist"));
    }
}
