import TeamDto from "../../Domain/DTOs/team/TeamDto";
import Team from "../../Domain/models/Team";
import TeamMember from "../../Domain/models/TeamMember";
import ITeamCommands from "../../Domain/repositories/teams/ITeamCommands";
import ITeamQueries from "../../Domain/repositories/teams/ITeamQueries";
import ITeamMemberCommands from "../../Domain/repositories/teamMember/ITeamMemberCommands";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";
import { IUserQueries } from "../../Domain/repositories/users/IUserQueries";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import ITeamService, { DeleteTeamResult } from "../../Domain/services/teams/ITeamService";
import ITournamentRegistrationsQueries from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsQueries";
import ITournamentRegistrationsCommands from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsCommands";
import ITournamentsQueries from "../../Domain/repositories/tournaments/ITournamentsQueries";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";

export default class TeamService implements ITeamService {
    public constructor(
        private readonly teamQueries: ITeamQueries,
        private readonly teamCommands: ITeamCommands,
        private readonly teamMemberCommands: ITeamMemberCommands,
        private readonly teamMemberQueries: ITeamMemberQueries,
        private readonly userQueries: IUserQueries,
        private readonly tournamentRegistrationQueries: ITournamentRegistrationsQueries,
        private readonly tournamentRegistrationCommands: ITournamentRegistrationsCommands,
        private readonly tournamentQueries: ITournamentsQueries
    ) {}

    async getAll(): Promise<Team[]> {
        return await this.teamQueries.findAll();
    }

    async getMyTeams(userId: number): Promise<Team[]> {
        if (!this.isValidId(userId)) {
            return [];
        }

        const memberships = await this.teamMemberQueries.findByUserId(userId);
        const teamIds = [...new Set(memberships.map((member) => member.teamId))];
        const teams = await Promise.all(
            teamIds.map((teamId) => this.teamQueries.findById(teamId))
        );

        return teams.filter((team) => team.id > 0);
    }

    async getById(id: number): Promise<Team> {
        if (!this.isValidId(id)) {
            return new Team();
        }

        const team = await this.teamQueries.findById(id);

        if (!this.exists(team)) {
            return new Team();
        }

        const members = await this.teamMemberQueries.findByTeamId(id);
        const membersList = await Promise.all(
            members.map(async (member) => {
                const user = await this.userQueries.findById(member.userId);

                return {
                    id: member.userId,
                    gamerTag: user.gamerTag,
                    role: member.role
                };
            })
        );
        const details = team as Team & {
            members: number;
            membersList: { id: number; gamerTag: string; role: string }[];
        };

        details.members = membersList.length;
        details.membersList = membersList;

        return details;
    }

    async canInvite(teamId: number, userId: number): Promise<boolean> {
        if (!this.isValidId(teamId) || !this.isValidId(userId)) {
            return false;
        }

        return await this.teamQueries.isCaptain(teamId, userId);
    }

    async create(dto: TeamDto, userId: number): Promise<Team> {
        if (!this.isValidId(userId) || !this.isValidTeamDto(dto)) {
            return new Team();
        }

        const existingTeam = await this.teamQueries.findByName(dto.name.trim());

        if (this.exists(existingTeam)) {
            return new Team();
        }

        const team = new Team(0,
            dto.name.trim(),
            dto.tag.trim(),
            dto.logo,
            dto.description,
            dto.gameId,
            new Date(Date.now())
        )

        const createdTeam = await this.teamCommands.create(team);

        if (!this.exists(createdTeam)) {
            return new Team();
        }

        const newCaptain = new TeamMember(
            [createdTeam.id, userId],
            createdTeam.id,
            userId,
            TeamMemberRole.CAPTAIN,
            new Date()
        );
        const captainAdded = await this.teamMemberCommands.create(newCaptain);

        if (captainAdded.userId === 0) {
            return new Team();
        }

        return createdTeam;
    }

    async update(id: number, dto: TeamDto, userId: number): Promise<boolean> {
        if (
            !this.isValidId(id) ||
            !this.isValidId(userId) ||
            !this.isValidTeamDto(dto)
        ) {
            return false;
        }

        const existingTeam = await this.teamQueries.findById(id);

        if (!this.exists(existingTeam)) {
            return false;
        }

        const isCaptain = await this.teamQueries.isCaptain(id, userId);

        if (!isCaptain) {
            return false;
        }

        const normalizedDto = this.normalizeDto(dto);

        const teamWithSameName = await this.teamQueries.findByName(normalizedDto.name);

        if (this.exists(teamWithSameName) && teamWithSameName.id !== id) {
            return false;
        }

        const updatedTeam = new Team(
            id,
            normalizedDto.name,
            normalizedDto.tag,
            normalizedDto.logo,
            normalizedDto.description,
            normalizedDto.gameId,
            existingTeam.createdAt
        );

        return await this.teamCommands.update(updatedTeam);
    }

    async delete(id: number, userId: number): Promise<DeleteTeamResult> {
        if (!this.isValidId(id) || !this.isValidId(userId)) {
            return {
                success: false,
                statusCode: 400,
                message: "Invalid team delete request."
            };
        }

        const existingTeam = await this.teamQueries.findById(id);

        if (!this.exists(existingTeam)) {
            return {
                success: false,
                statusCode: 404,
                message: "Team not found."
            };
        }

        const isCaptain = await this.teamQueries.isCaptain(id, userId);

        if (!isCaptain) {
            return {
                success: false,
                statusCode: 403,
                message: "Only the team captain can delete this team."
            };
        }

        const registrations = await this.tournamentRegistrationQueries.findByTeamId(id);
        const isRegisteredForOngoingTournament = await this.hasOngoingTournament(registrations.map((registration) => registration.tournamentId));

        if (isRegisteredForOngoingTournament) {
            return {
                success: false,
                statusCode: 409,
                message: "Team cannot be deleted while it is registered in an ongoing tournament."
            };
        }

        const registrationsDeleted = await this.deleteTournamentRegistrations(id, registrations.map((registration) => registration.tournamentId));

        if (!registrationsDeleted) {
            return {
                success: false,
                statusCode: 400,
                message: "Failed to deregister team from tournaments."
            };
        }

        const deleted = await this.teamCommands.delete(id);

        if (deleted) {
            return {
                success: true,
                statusCode: 200,
                message: "Team deleted successfully."
            };
        }

        return {
            success: false,
            statusCode: 400,
            message: "Failed to delete team."
        };
    }

    private exists(team: Team): boolean {
        return team.id > 0;
    }

    private async hasOngoingTournament(tournamentIds: number[]): Promise<boolean> {
        const tournaments = await Promise.all(
            tournamentIds.map((tournamentId) => this.tournamentQueries.findById(tournamentId))
        );

        return tournaments.some((tournament) => tournament.status === TournamentStatus.ONGOING);
    }

    private async deleteTournamentRegistrations(teamId: number, tournamentIds: number[]): Promise<boolean> {
        const results = await Promise.all(
            tournamentIds.map((tournamentId) => this.tournamentRegistrationCommands.delete(tournamentId, teamId))
        );

        return results.every((deleted) => deleted);
    }

    private isValidId(id: number): boolean {
        return Number.isInteger(id) && id > 0;
    }

    private normalizeDto(dto: TeamDto): TeamDto {
        return new TeamDto(
            dto.name.trim(),
            dto.tag.trim(),
            dto.logo,
            dto.description,
            dto.gameId
        );
    }

    private isValidTeamDto(dto: TeamDto): boolean {
        if (!dto) {
            return false;
        }

        const name = dto.name?.trim();
        const tag = dto.tag?.trim();

        return (
            this.isValidName(name) &&
            this.isValidTag(tag) &&
            this.isValidId(dto.gameId)
        );
    }

    private isValidName(name: string): boolean {
        return typeof name === "string" && name.length >= 2 && name.length <= 80;
    }

    private isValidTag(tag: string): boolean {
        return typeof tag === "string" && tag.length >= 2 && tag.length <= 6;
    }
}



