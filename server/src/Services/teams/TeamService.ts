import TeamDto from "../../Domain/DTOs/team/TeamDto";
import Team from "../../Domain/models/Team";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import ITeamCommands from "../../Domain/repositories/teams/ITeamCommands";
import ITeamQueries from "../../Domain/repositories/teams/ITeamQueries";

export default class TeamService implements ITeamService{
    public constructor(
        private readonly teamCommands : ITeamCommands,
        private readonly teamQueries : ITeamQueries
    ){}

    async getAll() : Promise<Team[]>
    {
        return await this.teamQueries.findAll();
    }

    async getById(id: number): Promise<TeamDto> {
        return await this.teamQueries.findById(id);
    }

    async add(dto: TeamDto): Promise<Team> {
        return await this.teamCommands.create(dto);
    }
    async update(id: number, newTeam: Team): Promise<boolean> {
        return await this.teamCommands.update(newTeam);
    }

    async delete(id: number): Promise<boolean> {
        return await this.teamCommands.delete(id);
    }

    async invite(teamId: number, userId: number): Promise<boolean> {
        return await this.teamCommands.invite(teamId, userId);
    }

     async respond(teamId: number, accepted: boolean): Promise<boolean> {
        return await this.teamCommands.respond(teamId, accepted);
    }

    async changeMemberRole(teamId: number,userId: number, role: string): Promise<boolean> {
        return await this.teamCommands.changeMemberRole(teamId, userId, role);
    }

    async removeMember(teamId: number, userId: number): Promise<boolean> {
        return await this.teamCommands.removeMember(teamId, userId);
    }

    
}