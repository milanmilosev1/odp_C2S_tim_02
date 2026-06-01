import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";

export default class PendingTeamInvitationDto {
    public constructor(
        public id: number = 0,
        public teamId: number = 0,
        public teamName: string = "",
        public teamTag: string = "",
        public status: TeamInvitationStatus = TeamInvitationStatus.PENDING,
        public createdAt: Date = new Date()
    ) {}
}
