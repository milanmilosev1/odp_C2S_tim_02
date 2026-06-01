import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";
import TeamMember from "../../models/TeamMember"
import TeamInvitation from "../../models/TeamInvitation"

export default interface ITeamInvitationService{

    sendInvite(inviteeID : number, captainId: number,teamId : number) : Promise<TeamInvitation>;
    respondToInvitation(inviteeID : number, teamID : number, response : boolean) : Promise<boolean>;
    getPendingInvitations(inviteeId: number) : Promise<TeamInvitation[]>;
}