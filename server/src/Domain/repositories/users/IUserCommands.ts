import { User } from "../../models/User";

export interface IUserCommands {
  create(user: User): Promise<User>;
  update(user: User): Promise<boolean>;
  deactivate(id: number): Promise<boolean>;
  exists(id: number): Promise<boolean>;
}
