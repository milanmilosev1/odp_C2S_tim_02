import TeamDto from "../../Domain/DTOs/team/TeamDto";
import Team from "../../Domain/models/Team";
import ITeamCommands from "../../Domain/repositories/teams/ITeamCommands";
import ITeamQueries from "../../Domain/repositories/teams/ITeamQueries";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import ITeamService from '../../Domain/services/teams/ITeamService';

export default class TeamService implements ITeamService {
    public constructor(
        private readonly teamQueries: ITeamQueries,
        private readonly teamCommands: ITeamCommands
    ) {}

    async getAll(): Promise<Team[]> {
        return await this.teamQueries.findAll();
    }

    async getById(id: number): Promise<Team> {
        return await this.teamQueries.findById(id);
    }

   /* async findByName(name: string): Promise<Team> {
        return await this.teamQueries.findByName(name);
    }*/

    async create(dto: TeamDto, userId: number): Promise<Team> {
        const createdTeam = await this.teamCommands.create(dto);

        if (!createdTeam.id) {
            return new Team();
        }

        const captainAdded = await this.teamCommands.addMember(
            createdTeam.id,
            userId,
            TeamMemberRole.CAPTAIN
        );

        if (!captainAdded) {
            return new Team();
        }

        return createdTeam;
    }

    async update(id: number, dto: TeamDto, userId: number): Promise<boolean> {
        const existingTeam = await this.teamQueries.findById(id);

        if (!existingTeam.gameId) {
            return false;
        }

        const isCaptain = await this.teamQueries.isCaptain(id, userId);

        if (!isCaptain) {
            return false;
        }

        const updatedTeam = new Team(
            id,
            dto.name,
            dto.tag,
            dto.logo,
            dto.description,
            dto.gameId,
            existingTeam.createdAt
        );

        return await this.teamCommands.update(updatedTeam);
    }

    async delete(id: number, userId: number): Promise<boolean> {
        const existingTeam = await this.teamQueries.findById(id);

        if (!existingTeam.gameId) {
            return false;
        }

        const isCaptain = await this.teamQueries.isCaptain(id, userId);

        if (!isCaptain) {
            return false;
        }

        return await this.teamCommands.delete(id);
    }

}