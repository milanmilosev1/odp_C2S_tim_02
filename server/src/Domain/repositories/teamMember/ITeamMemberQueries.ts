import TeamMember from "../../models/TeamMember";

export default interface ITeamMemberQueries {
    findById(id: number[]): Promise<TeamMember>;
    findAll(): Promise<TeamMember[]>;
    findByUserId(userId: number): Promise<TeamMember[]>;
    findByTeamId(teamId: number): Promise<TeamMember[]>;
}
