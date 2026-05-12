import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export default interface ITeamService {
    getAll(): Promise<Team[]>;

    getById(id: number): Promise<Team | null>;

    getByUserId(userId: number): Promise<Team[]>;

    create(dto: TeamDto, userId: number): Promise<Team>;

    update(id: number, dto: TeamDto, userId: number): Promise<boolean>;

    delete(id: number, userId: number): Promise<boolean>;

    invitePlayer(teamId: number, captainId: number, invitedUserId: number): Promise<boolean>;

    respondToInvitation(teamId: number,userId: number,accepted: boolean): Promise<boolean>;

    removeMember(teamId: number, captainId: number, memberId: number): Promise<boolean>;

    transferCaptain(teamId: number, currentCaptainId: number, newCaptainId: number): Promise<boolean>;

    leaveTeam(teamId: number, userId: number): Promise<boolean>;
}