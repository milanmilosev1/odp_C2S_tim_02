import type { Game } from "../../types/landing/types";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export default interface IGamesAPIService{
    getAll() : Promise<ApiResponse<Game[]>>;
}