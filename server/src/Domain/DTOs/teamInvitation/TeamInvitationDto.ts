import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";

export default class TeamInvitationDto{
    public constructor(
        public teamId: number=0,
        public inviterId: number=0,
        public inviteeId: number=0,
        public status: TeamInvitationStatus = TeamInvitationStatus.PENDING,
        public respondedAt:Date = new Date()
    ){}
}