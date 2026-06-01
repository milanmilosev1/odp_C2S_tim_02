import ITeamInvitationService from "../../Domain/services/teamInvitation/ITeamInvitationService";
import TeamInvitation from "../../Domain/models/TeamInvitation";
import PendingTeamInvitationDto from "../../Domain/DTOs/teamInvitation/PendingTeamInvitationDto";
import TeamMember from "../../Domain/models/TeamMember";

import ITeamMemberCommands from "../../Domain/repositories/teamMember/ITeamMemberCommands";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";

import ITeamInvitationCommands from "../../Domain/repositories/teamInvitation/ITeamInvitationCommands";
import ITeamInvitationQueries from "../../Domain/repositories/teamInvitation/ITeamInvitationQueries";

import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamInvitationStatus } from "../../Domain/enums/TeamInvitationStatus";

import ITeamQueries from "../../Domain/repositories/teams/ITeamQueries";

export default class TeamInvitationService implements ITeamInvitationService {
    public constructor(
        private readonly teamInvitationCommands: ITeamInvitationCommands,
        private readonly teamInvitationQueries: ITeamInvitationQueries,
        private readonly teamMemberCommands: ITeamMemberCommands,
        private readonly teamMemberQueries: ITeamMemberQueries,
        private readonly teamQueries: ITeamQueries
    ) {}

    async sendInvite(inviteeId: number, captainId: number, teamId: number): Promise<TeamInvitation> {
        if (inviteeId <= 0 || captainId <= 0 || teamId <= 0) {
            return new TeamInvitation();
        }

        if (inviteeId === captainId) {
            return new TeamInvitation();
        }

        const inviter = await this.teamMemberQueries.findById([teamId, captainId]);

        
        if (inviter.userId === 0) {
            return new TeamInvitation();
        }
        
        if (inviter.role !== TeamMemberRole.CAPTAIN) {
            return new TeamInvitation();
        }

        const inviteeMember = await this.teamMemberQueries.findById([teamId, inviteeId]);

        if (inviteeMember.userId !== 0) {
            return new TeamInvitation();
        }

        const pendingInvitation = await this.teamInvitationQueries.findPendingByTeamIdAndInviteeId(teamId, inviteeId);

        if (pendingInvitation.id !== 0) {
            return new TeamInvitation();
        }

        const dto = new TeamInvitation(0,
            teamId,
            captainId,
            inviteeId,
            TeamInvitationStatus.PENDING,
            new Date(Date.now()),
            new Date()
        );

        return await this.teamInvitationCommands.create(dto);
    }

    async respondToInvitation(inviteeId: number, teamId: number, response: boolean ): Promise<boolean> {
        if (inviteeId <= 0 || teamId <= 0) {
            return false;
        }

        const invitation = await this.teamInvitationQueries.findPendingByTeamIdAndInviteeId(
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
            invitation.status = TeamInvitationStatus.ACCEPTED;
            await this.teamInvitationCommands.update(invitation);
            
            const newMember = new TeamMember([teamId, inviteeId], teamId, inviteeId, TeamMemberRole.MEMBER, new Date());
            await this.teamMemberCommands.create(newMember);
            return true;
        }

        invitation.status = TeamInvitationStatus.DECLINED;
        return await this.teamInvitationCommands.update(invitation);
    }

    async getPendingInvitations(inviteeId: number): Promise<PendingTeamInvitationDto[]> {
        if (inviteeId <= 0) return [];

        const allInvs = await this.teamInvitationQueries.findByInviteeId(inviteeId);
        const pending = allInvs.filter(i => i.status === TeamInvitationStatus.PENDING);
        
        const results: PendingTeamInvitationDto[] = [];
        for (const inv of pending) {
            const team = await this.teamQueries.findById(inv.teamId);
            results.push(new PendingTeamInvitationDto(
                inv.id,
                inv.teamId,
                team.name,
                team.tag,
                inv.status,
                inv.createdAt
            ));
        }
        return results;
    }
}
