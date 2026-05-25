import axios from "axios";
import type { IUsersAPIService } from "./IUsersAPIService";
import type { UserDto } from "../../models/user/UserTypes";
import { readItem } from "../../helpers/local_storage";
import type { ApiResponse } from "../../types/response/ApiResponse";

const BASE = import.meta.env.VITE_API_URL + "/users";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const usersApi: IUsersAPIService & {
  changeRole(id: number, role: string): Promise<ApiResponse<void>>;
} = {
  async getAll() {
    // Spec says GET /api/users/all for admin list
    return axios.get<ApiResponse<UserDto[]>>(`${BASE}/all`, { headers: authHeader() })
      .then(r => r.data)
      .catch(() =>
        // Fallback to /users if /users/all doesn't work
        axios.get<ApiResponse<UserDto[]>>(BASE, { headers: authHeader() })
          .then(r => r.data)
          .catch(e => err(e, "Failed to load users"))
      );
  },
  async getById(id) {
    return axios.get<ApiResponse<UserDto>>(`${BASE}/${id}`, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to load user"));
  },
  async deactivate(id) {
    return axios.patch<ApiResponse<void>>(`${BASE}/${id}/deactivate`, {}, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to deactivate user"));
  },
<<<<<<< HEAD
  async update(id, data) {
    return axios.patch<ApiResponse<UserDto>>(`${BASE}/${id}`, data, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to update user"));
  }
=======
  async changeRole(id: number, role: string) {
    return axios.put<ApiResponse<void>>(`${BASE}/${id}/role`, { role }, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to change user role"));
  },
>>>>>>> da3d2ec921778cd793f2240e191fcd228e912916
};
