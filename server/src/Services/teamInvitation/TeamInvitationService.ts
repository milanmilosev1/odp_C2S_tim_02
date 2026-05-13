import ITeamInvitationService from "../../Domain/services/teamInvitation/ITeamInvitationService";
import TeamInvitation from "../../Domain/models/TeamInvitation";
import TeamInvitationDto from "../../Domain/DTOs/teamInvitation/TeamInvitationDto";
import ITeamMemberCommands from "../../Domain/repositories/teamMember/ITeamMemberCommands";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";
import ITeamInvitationCommands from "../../Domain/repositories/teamInvitation/ITeamInvitationCommands";
import ITeamInvitationQueries from "../../Domain/repositories/teamInvitation/ITeamInvitationQueries";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamInvitationStatus } from "../../Domain/enums/TeamInvitationStatus";
import TeamMemberDto from "../../Domain/DTOs/teamMember/TeamMemberDto";
export default class TeamInvitationService implements ITeamInvitationService
{
    public constructor(
        private readonly teamInvitationCommands : ITeamInvitationCommands,
        private readonly teamInvitationQueries : ITeamInvitationQueries,
        private readonly teamMemberCommands : ITeamMemberCommands,
        private readonly teamMemberQueries : ITeamMemberQueries

    ){}
    async sendInvite(inviteeId: number, captainId: number, teamId: number): Promise<TeamInvitation> {
        if(inviteeId === captainId)
        {
            return new TeamInvitation();
        }

        const inviter=await this.teamMemberQueries.findById([teamId,captainId]);

        if(inviter.userId == 0)
        {
            return new TeamInvitation();
        }
        if(inviter.role !== TeamMemberRole.CAPTAIN)
        {
            return new TeamInvitation();
        }

        const inviteeMember = await this.teamMemberQueries.findById([teamId,inviteeId]);

        if(inviteeMember.userId !== 0)
        {
            return new TeamInvitation();
        }

        const pendingInvitation = await this.teamInvitationQueries.findPendingByTeamIdAndInviteeId(teamId,inviteeId);

        if(pendingInvitation.id !== 0)
        {
            return new TeamInvitation();
        }

        const dto = new TeamInvitationDto(
        teamId,
        captainId,
        inviteeId,
        TeamInvitationStatus.PENDING,
        undefined);

        return this.teamInvitationCommands.create(dto);
    }
    async respondToInvitation(inviteeId: number, teamID: number, response: boolean): Promise<boolean> {
        const pozivnica = await this.teamInvitationQueries.findPendingByTeamIdAndInviteeId(teamID,inviteeId);
        if(pozivnica.id === 0)
        {
            return false;
        }
        if(response === true)
        {
            pozivnica.status = TeamInvitationStatus.ACCEPTED;
            pozivnica.respondedAt = new Date();
            if(await this.teamInvitationCommands.update(pozivnica))
            {
                 const dto = new TeamMemberDto(teamID,inviteeId,TeamMemberRole.MEMBER);
                if(await this.teamMemberCommands.create(dto))
                {
                    return true;
                }

            }
            return false;
           
            

        }

        if(response === false)
        {
            pozivnica.status = TeamInvitationStatus.DECLINED;
            pozivnica.respondedAt = new Date();
            if(await this.teamInvitationCommands.update(pozivnica))
            {
                return true;
            }
            return false;
        }
        return false;
    }


}
