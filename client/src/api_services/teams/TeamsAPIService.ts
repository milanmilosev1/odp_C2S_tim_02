import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { Team, TeamDetails } from "../../types/landing/types";
import type { Invitation } from "../../types/user/types";
import type { ApiResponse } from "../../types/response/ApiResponse";

const BASE = import.meta.env.VITE_API_URL + "/teams";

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

export const teamsApi = {
  async getAll(): Promise<ApiResponse<Team[]>> {
    return axios
      .get<ApiResponse<Team[]>>(BASE, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load teams"));
  },

  async getMyTeams(): Promise<ApiResponse<Team[]>> {
    return axios
      .get<ApiResponse<Team[]>>(`${BASE}/me`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load your teams"));
  },

  async getMyInvitations(): Promise<ApiResponse<Invitation[]>> {
    return axios
      .get<ApiResponse<Invitation[]>>(`${BASE}/invitations`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load invitations"));
  },

  async getById(id: string): Promise<ApiResponse<TeamDetails>> {
    return axios
      .get<ApiResponse<TeamDetails>>(`${BASE}/${id}`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load team"));
  },

  async canInvite(teamId: number): Promise<ApiResponse<boolean>> {
    return axios
      .get<ApiResponse<boolean>>(`${BASE}/${teamId}/can-invite`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to check invitation permissions"));
  },

  async create(teamDto: {
    name: string;
    tag: string;
    gameId: number;
    description?: string;
    logo?: string;
  }): Promise<ApiResponse<Team>> {
    return axios
      .post<ApiResponse<Team>>(BASE, { teamDto }, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to create team"));
  },

  async update(
    id: number,
    data: Partial<{ name: string; tag: string; description: string; logo: string }>
  ): Promise<ApiResponse<void>> {
    return axios
      .put<ApiResponse<void>>(`${BASE}/${id}`, data, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update team"));
  },

  async deleteTeam(id: number): Promise<ApiResponse<void>> {
    return axios
      .delete<ApiResponse<void>>(`${BASE}/${id}`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to delete team"));
  },

  /** Captain invites a user by gamerTag to the team */
  async invite(teamId: number, gamerTag: string): Promise<ApiResponse<void>> {
    return axios
      .post<ApiResponse<void>>(
        `${BASE}/${teamId}/invite`,
        { gamerTag },
        { headers: authHeader() }
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to send invitation"));
  },

  async inviteByGamerTag(teamId: number, gamerTag: string): Promise<ApiResponse<void>> {
    return this.invite(teamId, gamerTag);
  },

  /** Respond to an invitation: accept or decline */
  async respondToInvite(
    teamId: number,
    accept: boolean
  ): Promise<ApiResponse<void>> {
    return axios
      .put<ApiResponse<void>>(
        `${BASE}/${teamId}/respond`,
        { accept },
        { headers: authHeader() }
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to respond to invitation"));
  },

  /** Remove a member or leave a team */
  async removeMember(teamId: number, userId: number): Promise<ApiResponse<void>> {
    return axios
      .delete<ApiResponse<void>>(`${BASE}/${teamId}/member/${userId}`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to remove member"));
  },

  /** Transfer captaincy to another member */
  async transferCaptaincy(teamId: number, newCaptainId: number): Promise<ApiResponse<void>> {
    return axios
      .put<ApiResponse<void>>(
        `${BASE}/${teamId}/transfer-captain`,
        { newCaptainId },
        { headers: authHeader() }
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to transfer captaincy"));
  },
};
