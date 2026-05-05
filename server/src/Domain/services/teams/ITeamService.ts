import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export interface ITeamService{
    getAll() : Promise<Team[]>;
    add(dto : TeamDto) : Promise<Team>;
    getById(id: number) : Promise<TeamDto>;
    update(id: number,newTeam : Team) : Promise<boolean>;
    delete(id: number): Promise<boolean>;
    invite(teamId : number, userId : number) : Promise<boolean>;
    respond(teamId : number, accepted : boolean) : Promise<boolean>;
    changeMemberRole(teamId : number, userId : number, role : string) : Promise<boolean>;
    removeMember(teamId : number, userId : number) : Promise<boolean>;
}