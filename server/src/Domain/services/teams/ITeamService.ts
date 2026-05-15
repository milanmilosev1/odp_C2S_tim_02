import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export default interface ITeamService {
    getAll(): Promise<Team[]>;
    getById(id: number): Promise<Team | null>;
    create(dto: TeamDto, userId: number): Promise<Team>;
    update(id: number, dto: TeamDto, userId: number): Promise<boolean>;
    delete(id: number, userId: number): Promise<boolean>;
}