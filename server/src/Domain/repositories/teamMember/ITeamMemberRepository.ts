import TeamMemberDto from "../../DTOs/teamMember/TeamMemberDto";
import TeamMember from "../../models/TeamMember";

export default interface ITeamMemberRepository{
    findById(id: number[]): Promise<TeamMember>;
    findAll(): Promise<TeamMemberDto[]>;
    findByUserId(userId: number): Promise<TeamMember[]>;
    findByTeamId(teamId: number): Promise<TeamMember[]>;
    create(dto: TeamMemberDto): Promise<TeamMember>;
    update(teamMember: TeamMember): Promise<boolean>;
    delete(id: number[]): Promise<boolean>;
    changeUserToCaptain(id: number[]): Promise<boolean>;
    checkIfUserAlreadyInTeam(userId: number, teamId: number): Promise<boolean>;
}