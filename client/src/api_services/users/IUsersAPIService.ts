import type { UserDto } from "../../models/user/UserTypes";
import type { ApiResponse } from "../../types/response/ApiResponse";

export interface IUsersAPIService {
  getAll(): Promise<ApiResponse<UserDto[]>>;
  getById(id: number): Promise<ApiResponse<UserDto>>;
  deactivate(id: number): Promise<ApiResponse<void>>;
}
