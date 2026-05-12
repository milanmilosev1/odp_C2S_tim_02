import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export default interface ITeamCommands{
    create(dto: TeamDto): Promise<Team>;
    update(game: Team): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}