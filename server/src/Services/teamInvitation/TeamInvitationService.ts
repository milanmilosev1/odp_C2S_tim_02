import ITeamInvitationService from "../../Domain/services/teamInvitation/ITeamInvitationService";
import TeamInvitation from "../../Domain/models/TeamInvitation";
import TeamInvitationDto from "../../Domain/DTOs/teamInvitation/TeamInvitationDto";

import ITeamMemberCommands from "../../Domain/repositories/teamMember/ITeamMemberCommands";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";

import ITeamInvitationCommands from "../../Domain/repositories/teamInvitation/ITeamInvitationCommands";
import ITeamInvitationQueries from "../../Domain/repositories/teamInvitation/ITeamInvitationQueries";

import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamInvitationStatus } from "../../Domain/enums/TeamInvitationStatus";

export default class TeamInvitationService implements ITeamInvitationService {
    public constructor(
        private readonly teamInvitationCommands: ITeamInvitationCommands,
        private readonly teamInvitationQueries: ITeamInvitationQueries,
        private readonly teamMemberCommands: ITeamMemberCommands,
        private readonly teamMemberQueries: ITeamMemberQueries
    ) {}

    async sendInvite(
        inviteeId: number,
        captainId: number,
        teamId: number
    ): Promise<TeamInvitation> {
        if (inviteeId <= 0 || captainId <= 0 || teamId <= 0) {
            return new TeamInvitation();
        }

        if (inviteeId === captainId) {
            return new TeamInvitation();
        }

        const inviter = await this.teamMemberQueries.findById([
            teamId,
            captainId
        ]);

        if (inviter.userId === 0) {
            return new TeamInvitation();
        }

        if (inviter.role !== TeamMemberRole.CAPTAIN) {
            return new TeamInvitation();
        }

        const inviteeMember = await this.teamMemberQueries.findById([
            teamId,
            inviteeId
        ]);

        if (inviteeMember.userId !== 0) {
            return new TeamInvitation();
        }

        const pendingInvitation =
            await this.teamInvitationQueries.findPendingByTeamIdAndInviteeId(
                teamId,
                inviteeId
            );

        if (pendingInvitation.id !== 0) {
            return new TeamInvitation();
        }

        const dto = new TeamInvitationDto(
            teamId,
            captainId,
            inviteeId,
            TeamInvitationStatus.PENDING,
            undefined
        );

        return await this.teamInvitationCommands.create(dto);
    }

    async respondToInvitation(
        inviteeId: number,
        teamId: number,
        response: boolean
    ): Promise<boolean> {
        if (inviteeId <= 0 || teamId <= 0) {
            return false;
        }

        const invitation =
            await this.teamInvitationQueries.findPendingByTeamIdAndInviteeId(
                teamId,
                inviteeId
            );

        if (invitation.id === 0) {
            return false;
        }

        const alreadyMember = await this.teamMemberQueries.findById([
            teamId,
            inviteeId
        ]);

        if (alreadyMember.userId !== 0) {
            return false;
        }

        invitation.respondedAt = new Date();

        if (response === true) {
            return await this.teamInvitationCommands.acceptInvitationAndAddMember(
                invitation.id,
                teamId,
                inviteeId
            );
        }

        invitation.status = TeamInvitationStatus.DECLINED;
        return await this.teamInvitationCommands.update(invitation);
    }
}