import type { Team, TeamDetails } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default interface ITeamsAPIService {
    getAll(): Promise<ApiResponse<Team[]>>;
    getById(id: string): Promise<ApiResponse<TeamDetails>>;
}