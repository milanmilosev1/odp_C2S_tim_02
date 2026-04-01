import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export default interface IGameRepository {
    findById(id: number): Promise<TeamDto | null>;
    findByName(name: string): Promise<Team>;
    findAll(): Promise<Team[]>;
    create(dto: TeamDto): Promise<Team>;
    update(game: Team): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}