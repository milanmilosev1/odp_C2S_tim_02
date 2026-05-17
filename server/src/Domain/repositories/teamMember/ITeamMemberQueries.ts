import TeamMember from "../../models/TeamMember";
import Team from "../../models/Team";

export default interface ITeamMemberQueries {
    findById(id: number[]): Promise<TeamMember>;
    findAll(): Promise<TeamMember[]>;
    findByUserId(userId: number): Promise<TeamMember[]>;
    findByTeamId(teamId: number): Promise<TeamMember[]>;
    checkIfUserAlreadyInTeam(userId: number, teamId: number): Promise<boolean>;
    findAllTeamsByUserId(userId: number): Promise<Team[]>;
}