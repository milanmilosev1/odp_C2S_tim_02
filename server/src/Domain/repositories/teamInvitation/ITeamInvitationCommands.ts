import TeamInvitationDto from "../../DTOs/teamInvitation/TeamInvitationDto";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";
import TeamInvitation from "../../models/TeamInvitation";

export default interface ITeamInvitationCommands{
    create(dto: TeamInvitationDto): Promise<TeamInvitation>;
    update(game: TeamInvitation): Promise<boolean>;
    delete(id: number): Promise<boolean>;
   
}