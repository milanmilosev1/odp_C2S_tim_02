import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type IGamesAPIService from "./IGamesAPIService";
import type { Game } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

const BASE = import.meta.env.VITE_API_URL + "/games";

const authHeader = () => {
    const token = readItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const gamesApi: IGamesAPIService = {
    async getAll() {
        return await axios.get<ApiResponse<Game[]>>(BASE, { headers: authHeader() })
            .then(r => r.data).catch(e => err(e, "Failed to load games"));
    }
};