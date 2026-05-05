import type { Team } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default interface ITeamsAPIService {
    getAll(): Promise<ApiResponse<Team[]>>;
}