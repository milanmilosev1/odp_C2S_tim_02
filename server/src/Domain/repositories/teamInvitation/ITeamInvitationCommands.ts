import TeamInvitationDto from "../../DTOs/teamInvitation/TeamInvitationDto";
import TeamInvitation from "../../models/TeamInvitation";

export default interface ITeamInvitationCommands {
    create(teamInvitation: TeamInvitation): Promise<TeamInvitation>;
    update(teamInvitation: TeamInvitation): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}