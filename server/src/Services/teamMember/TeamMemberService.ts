import TeamDto from "../../Domain/DTOs/team/TeamDto";
import Team from "../../Domain/models/Team";
import ITeamMemberCommands from "../../Domain/repositories/teamMember/ITeamMemberCommands";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";
import TeamMember from "../../Domain/models/TeamMember";
import TeamMemberDto from "../../Domain/DTOs/teamMember/TeamMemberDto"
import ITeamMemberService from "../../Domain/services/teamMember/ITeamMemberService";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";


export default class TeamMemberService implements ITeamMemberService{
    public constructor(
        private readonly teamMemberQueries : ITeamMemberQueries,
        private readonly teamMemberCommands : ITeamMemberCommands 
    ){}
    async getTeamsForUser(userId: number): Promise<Team[]> {
        return await this.teamMemberQueries.findAllTeamsByUserId(userId);
    }
    async promoteToCaptain(teamId: number,captainId: number,promotedCaptainId: number): Promise<boolean> {
    const currentCaptain = await this.teamMemberQueries.findById([teamId, captainId]);

    if (currentCaptain.userId === 0) {
        return false;
    }

    if (currentCaptain.role !== TeamMemberRole.CAPTAIN) {
        return false;
    }

    const promotedMember = await this.teamMemberQueries.findById([teamId, promotedCaptainId]);

    if (promotedMember.userId === 0) {
        return false;
    }

    const oldCaptainUpdated = await this.teamMemberCommands.changeCaptainToMember([teamId, captainId]);

    if (!oldCaptainUpdated) {
        return false;
    }

    const newCaptainUpdated = await this.teamMemberCommands.changeUserToCaptain([teamId, promotedCaptainId]);

    return newCaptainUpdated;
    }

    async deleteMember(teamId: number, userId: number): Promise<boolean> {
        return await this.teamMemberCommands.delete([teamId,userId]);
    }
}


    