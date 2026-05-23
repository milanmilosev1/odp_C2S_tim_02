import TeamMemberDto from "../../DTOs/teamMember/TeamMemberDto";
import TeamMember from "../../models/TeamMember";

export default interface ITeamMemberCommands{
    create(teamMember: TeamMember): Promise<TeamMember>;
    update(teamMember: TeamMember): Promise<boolean>;
    delete(id: number[]): Promise<boolean>;
}