import TeamInvitationDto from "../../DTOs/teamInvitation/TeamInvitationDto";
import TeamInvitation from "../../models/TeamInvitation";

export default interface ITeamInvitationCommands {
    create(dto: TeamInvitationDto): Promise<TeamInvitation>;
    update(teamInvitation: TeamInvitation): Promise<boolean>;
    delete(id: number): Promise<boolean>;
    acceptInvitationAndAddMember(invitationId: number,teamId: number,inviteeId: number): Promise<boolean>;
}