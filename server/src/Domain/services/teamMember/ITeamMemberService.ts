import Team from "../../models/Team";

export default interface ITeamMemberService {
    getTeamsForUser(userId: number): Promise<Team[]>;

    promoteToCaptain(teamId: number,captainId: number,promotedCaptainId: number): Promise<boolean>;

    deleteMember(teamId: number,requestUserId: number,targetUserId: number): Promise<boolean>;
}