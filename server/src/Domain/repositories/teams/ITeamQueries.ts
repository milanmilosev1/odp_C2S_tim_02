import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export default interface ITeamQueries{
    findById(id: number): Promise<Team>;
    findByName(name: string): Promise<Team>;
    findAll(): Promise<Team[]>;
    isCaptain(gameId : number,id:number) : Promise<boolean>;
}