import type { Game } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default interface IGamesAPIService{
    getAll() : Promise<ApiResponse<Game[]>>;
}