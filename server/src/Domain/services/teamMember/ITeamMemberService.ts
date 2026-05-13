import TeamMemberDto from "../../DTOs/teamMember/TeamMemberDto";
import Team from "../../models/Team";
import TeamMember from "../../models/TeamMember";

export default interface ITeamMemberService{
    getTeamsForUser(userId : number) : Promise<Team[]>;
    promoteToCaptain(teamId: number,captainId : number, promotedCaptainId : number) : Promise<boolean>;
    deleteMember(teamId : number, userId : number) : Promise<boolean>;
}