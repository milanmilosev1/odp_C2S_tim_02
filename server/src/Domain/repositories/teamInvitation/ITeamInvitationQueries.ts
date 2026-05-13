import TeamInvitation from "../../models/TeamInvitation";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";

export default interface ITeamInvitationQueries {
    findById(id: number): Promise<TeamInvitation | null>;

    findAll(): Promise<TeamInvitation[]>;

    findByStatus(status: TeamInvitationStatus): Promise<TeamInvitation[]>;

    findByTeamId(teamId: number): Promise<TeamInvitation[]>;

    findByInviteeId(inviteeId: number): Promise<TeamInvitation[]>;

    findPendingByTeamIdAndInviteeId(teamId: number,inviteeId: number): Promise<TeamInvitation>;
}