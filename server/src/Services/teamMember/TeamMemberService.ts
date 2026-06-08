import Team from "../../Domain/models/Team";
import ITeamMemberCommands from "../../Domain/repositories/teamMember/ITeamMemberCommands";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";
import ITeamQueries from "../../Domain/repositories/teams/ITeamQueries";
import ITeamMemberService from "../../Domain/services/teamMember/ITeamMemberService";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";

export default class TeamMemberService implements ITeamMemberService {
    public constructor(
        private readonly teamMemberQueries: ITeamMemberQueries,
        private readonly teamMemberCommands: ITeamMemberCommands,
        private readonly teamQueries: ITeamQueries
    ) {}

    async getTeamsForUser(userId: number): Promise<Team[]> {
        if (!userId || userId <= 0) {
            return [];
        }

        const memberships = await this.teamMemberQueries.findByUserId(userId);
        const teamIds = [...new Set(memberships.map((member) => member.teamId))];
        const teams = await Promise.all(
            teamIds.map((teamId) => this.teamQueries.findById(teamId))
        );

        return teams.filter((team) => team.id > 0);
    }

    async promoteToCaptain(teamId: number, captainId: number, promotedCaptainId: number): Promise<boolean> {
        if (!teamId || !captainId || !promotedCaptainId) {
            return false;
        }

        if (teamId <= 0 || captainId <= 0 || promotedCaptainId <= 0) {
            return false;
        }

        if (captainId === promotedCaptainId) {
            return false;
        }

        const currentCaptain = await this.teamMemberQueries.findById([
            teamId,
            captainId
        ]);

        if (currentCaptain.userId === 0) {
            return false;
        }

        if (currentCaptain.role !== TeamMemberRole.CAPTAIN) {
            return false;
        }

        const promotedMember = await this.teamMemberQueries.findById([
            teamId,
            promotedCaptainId
        ]);

        if (promotedMember.userId === 0) {
            return false;
        }

        if (promotedMember.role !== TeamMemberRole.MEMBER) {
            return false;
        }

        currentCaptain.role = TeamMemberRole.MEMBER;
        await this.teamMemberCommands.update(currentCaptain);

        promotedMember.role = TeamMemberRole.CAPTAIN;
        return await this.teamMemberCommands.update(promotedMember);
    }

    async deleteMember(
        teamId: number,
        requestUserId: number,
        targetUserId: number
    ): Promise<boolean> {
        if (!teamId || !requestUserId || !targetUserId) {
            return false;
        }

        if (teamId <= 0 || requestUserId <= 0 || targetUserId <= 0) {
            return false;
        }

        const requester = await this.teamMemberQueries.findById([
            teamId,
            requestUserId
        ]);

        if (requester.userId === 0) {
            return false;
        }

        const targetMember = await this.teamMemberQueries.findById([
            teamId,
            targetUserId
        ]);

        if (targetMember.userId === 0) {
            return false;
        }

        const isLeavingTeam = requestUserId === targetUserId;

        if (isLeavingTeam) {
            if (targetMember.role === TeamMemberRole.CAPTAIN) {
                return false;
            }

            return await this.teamMemberCommands.delete([
                teamId,
                targetUserId
            ]);
        }

        if (requester.role !== TeamMemberRole.CAPTAIN) {
            return false;
        }

        if (targetMember.role === TeamMemberRole.CAPTAIN) {
            return false;
        }

        return await this.teamMemberCommands.delete([
            teamId,
            targetUserId
        ]);
    }
}
