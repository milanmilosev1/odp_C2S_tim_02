import TeamInvitationDto from "../../DTOs/teamInvitation/TeamInvitationDto";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";
import TeamInvitation from "../../models/TeamInvitation";

export default interface ITeamInvitationQueries{
    findById(id: number): Promise<TeamInvitationDto>;
    findAll(): Promise<TeamInvitation[]>;
     findByStatus(status:TeamInvitationStatus) : Promise<TeamInvitation[]>;
}