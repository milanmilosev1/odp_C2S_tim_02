import { TeamMemberRole } from "../../enums/TeamMemberRole";

export default class TeamMemberDto{
    public constructor(
        public teamId: number = 0,
        public userId: number = 0,
        public role: TeamMemberRole = TeamMemberRole.MEMBER
    ) {}
}