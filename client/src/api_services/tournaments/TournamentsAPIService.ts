import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type ITournametsAPIService from "./ITournamentsAPIService";
import type { Registration, Tournament, TournamentDetails } from "../../types/landing/types";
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
        return await axios.get<ApiResponse<TournamentDetails>>(BASE + "/" + tournmanetId)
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

    async registerTeamToTournament(
        tournamentId: number,
        teamId: number,
        roster?: { playerIds: number[]; substituteUserId?: number | null }
    ) {
        return await axios.post<ApiResponse<Registration>>(
            `${BASE}/${tournamentId}/register/${teamId}`,
            roster ?? {},
            { headers: authHeader() }
        )
        .then(r => r.data)
        .catch(e => err(e, "Failed to register team to tournament"));
    },

    async deregisterTeamFromTournament(tournamentId: number, teamId: number) {
        return await axios.delete<ApiResponse<Tournament>>(
            `${BASE}/${tournamentId}/deregister/${teamId}`,
            { headers: authHeader() }
        )
        .then(r => r.data)
        .catch(e => err(e, "Failed to deregister team from tournament"));
    },
    
    async confirmRegistration(tournamentId: number, teamId: number, accepted = true): Promise<ApiResponse<Tournament>> {
        return await axios.patch<ApiResponse<Tournament>>(
           `${BASE}/${tournamentId}/registrations/${teamId}`,
            { accepted }, 
            { headers: authHeader() }
         )
        .then(r => r.data)
        .catch(e => err<Tournament>(e, "Failed to update tournament registration"));
    },
    
    async generateBracket(tournamentId: number){

        return await axios.post<ApiResponse<Tournament>>(`${BASE}/${tournamentId}/bracket`,
            {}, {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to generate bracket"));
    },
    
    async addTournamentToWatchList(tournamentId: number, userId: number){
        // Popravljen URL (dodata kosa crta pre ${tournamentId})
        return await axios.post<ApiResponse<Tournament>>(`${BASE}/${tournamentId}/watchlist`,
            { userId: userId },
            {headers: authHeader()})
            .then(r => r.data).catch(e => err(e, "Failed to add tournament to watchlist"));
    },
    
    async removeTournamentFromWatchList(tournamentId: number, userId: number){
        // Popravljen URL (dodata kosa crta pre ${tournamentId})
        return await axios.delete<ApiResponse<Tournament>>(`${BASE}/${tournamentId}/watchlist`,
            {
                headers: authHeader(),
                data: { userId: userId } // Express delete ponekad traži userId u body-ju kroz data config
            })
            .then(r => r.data).catch(e => err(e, "Failed to remove tournament from watchlist"));
    },

    async getWatchedTournaments(userId: number): Promise<ApiResponse<Tournament[]>> {
        return await axios.get<ApiResponse<Tournament[]>>(
            `${BASE}/user/${userId}/watchlist`,
            { headers: authHeader() }
        )
        .then(r => r.data)
        .catch(e => err(e, "Failed to load watched tournaments"));
    }
}
