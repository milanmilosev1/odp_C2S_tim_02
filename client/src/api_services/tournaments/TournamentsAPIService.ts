import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type ITournametsAPIService from "./ITournametsAPIService";
import type { Tournament } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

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
        return await axios.get<ApiResponse<Tournament[]>>(BASE, { headers: authHeader() })
            .then(r => r.data).catch(e => err(e, "Failed to load tournaments"));
    }
}