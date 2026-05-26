import type { Team, TeamDetails } from "../../types/landing/types";
import type { ApiResponse } from "../../types/response/ApiResponse";
import type { Invitation } from "../../types/user/types";

export default interface ITeamsAPIService {
    getAll(): Promise<ApiResponse<Team[]>>;
    getAllForUser(): Promise<ApiResponse<Team[]>>;
    getMyInvitations(): Promise<ApiResponse<Invitation[]>>;
    getById(id: string): Promise<ApiResponse<TeamDetails>>;
    create(teamDto: { name: string; tag: string; gameId: number; description?: string; logo?: string }): Promise<ApiResponse<Team>>;
    update(id: number, data: Partial<{ name: string; tag: string; description: string; logo: string }>): Promise<ApiResponse<void>>;
    deleteTeam(id: number): Promise<ApiResponse<void>>;
    invite(teamId: number, gamerTag: string): Promise<ApiResponse<void>>;
    respondToInvite(teamId: number, accept: boolean): Promise<ApiResponse<void>>;
    removeMember(teamId: number, userId: number): Promise<ApiResponse<void>>;
}