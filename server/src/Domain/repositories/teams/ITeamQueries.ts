import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export default interface ITeamQueries{
    findById(id: number): Promise<TeamDto>;
    findByName(name: string): Promise<Team>;
    findAll(): Promise<Team[]>;
   
}