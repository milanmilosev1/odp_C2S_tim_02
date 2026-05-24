import type { Game } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default interface IGamesAPIService {
    getAll(): Promise<ApiResponse<Game[]>>;
    getById(id: number): Promise<ApiResponse<Game>>;
    create(game: { name: string; genre: string; maxTeamSize: number; logo?: string }): Promise<ApiResponse<Game>>;
    update(id: number, game: { name: string; genre: string; maxTeamSize: number; logo?: string }): Promise<ApiResponse<void>>;
    deleteGame(id: number): Promise<ApiResponse<void>>;
}