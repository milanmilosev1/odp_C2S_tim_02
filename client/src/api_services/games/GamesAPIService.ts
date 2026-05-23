import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type IGamesAPIService from "./IGamesAPIService";
import type { Game } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

const BASE = import.meta.env.VITE_API_URL + "/games";

const authHeader = () => {
    const token = readItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
    success: false,
    message: axios.isAxiosError(e)
        ? (e.response?.data as { message?: string })?.message ?? fallback
        : fallback,
});

export const gamesApi: IGamesAPIService = {
    async getAll() {
        return axios
            .get<ApiResponse<Game[]>>(BASE, { headers: authHeader() })
            .then((r) => r.data)
            .catch((e) => err(e, "Failed to load games"));
    },

    async getById(id: number) {
        return axios
            .get<ApiResponse<Game>>(`${BASE}/${id}`, { headers: authHeader() })
            .then((r) => r.data)
            .catch((e) => err(e, "Failed to load game"));
    },

    async create(game) {
        return axios
            .post<ApiResponse<Game>>(BASE, game, { headers: authHeader() })
            .then((r) => r.data)
            .catch((e) => err(e, "Failed to create game"));
    },

    async update(id, game) {
        return axios
            .put<ApiResponse<void>>(`${BASE}/${id}`, game, { headers: authHeader() })
            .then((r) => r.data)
            .catch((e) => err(e, "Failed to update game"));
    },

    async deleteGame(id) {
        return axios
            .delete<ApiResponse<void>>(`${BASE}/${id}`, { headers: authHeader() })
            .then((r) => r.data)
            .catch((e) => err(e, "Failed to delete game"));
    },
};