import type { Tournament } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default interface ITournametsAPIService{
    getAll(): Promise<ApiResponse<Tournament[]>>;
} 