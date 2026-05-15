import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { Team, TeamDetails } from "../../types/landing/types";
import type ITeamsAPIService from "./ITeamsAPIService";
import type { ApiResponse } from "../../types/response/ApiResponse";

const BASE = import.meta.env.VITE_API_URL + "/teams";

const authHeader = () => {
    const token = readItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const teamsApi: ITeamsAPIService = {
    async getAll(): Promise<ApiResponse<Team[]>> {
        return await axios.get<ApiResponse<Team[]>>(BASE, { headers: authHeader() })
            .then(r => r.data).catch(e => err(e, "Failed to load tournaments"));
    },
    async getById(id: string): Promise<ApiResponse<TeamDetails>> {
        return await axios.get<ApiResponse<TeamDetails>>(`${BASE}/${id}`, { headers: authHeader() })
            .then(r => r.data).catch(e => err(e, "Failed to load team"));
    }
}