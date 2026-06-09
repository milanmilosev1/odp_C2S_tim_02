import TeamDto from "../../DTOs/team/TeamDto";
import Team from "../../models/Team";

export type DeleteTeamResult = {
    success: boolean;
    statusCode: number;
    message: string;
};

export default interface ITeamService {
    getAll(): Promise<Team[]>;
    getMyTeams(userId: number): Promise<Team[]>;
    getById(id: number): Promise<Team>;
    canInvite(teamId: number, userId: number): Promise<boolean>;
    create(dto: TeamDto, userId: number): Promise<Team>;
    update(id: number, dto: TeamDto, userId: number): Promise<boolean>;
    delete(id: number, userId: number): Promise<DeleteTeamResult>;
}
