import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";
import {TeamMemberRole }from "../../enums/TeamMemberRole";

export default interface ITeamCommands{
    create(dto: TeamDto): Promise<Team>;
    update(game: Team): Promise<boolean>;
    delete(id: number): Promise<boolean>;
    addMember(teamId: number,userId : number, role :TeamMemberRole ) : Promise<boolean>;
}

