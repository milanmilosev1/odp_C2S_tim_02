import { TeamInvitationStatus } from "../enums/TeamInvitationStatus";

export default class TeamInvitation{
    public constructor(
        public id: number = 0,
        public teamId: number = 0,
        public inviterId: number = 0,
        public inviteeId: number = 0,
        public status: TeamInvitationStatus = TeamInvitationStatus.PENDING,
        public createdAt : Date = new Date(),
        public respondedAt : Date = new Date(),

    ){}
}