import TournamentRegistration from "../../Domain/models/TournamentRegistration";
import TournamentRegistrationDto from "../../Domain/DTOs/tournamentRegistration/TournamentRegistrationDto";
import { Tournament } from "../../Domain/models/Tournament";
import { TournamentRegistrationStatus } from "../../Domain/enums/TournamentRegistrationStatus";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import ITournamentRegistrationService from "../../Domain/services/tournamentRegistration/ITournamentRegistrationService";
import ITournamentRegistrationsCommands from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsCommands";
import ITournamentRegistrationsQueries from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsQueries";
import ITournamentsQueries from "../../Domain/repositories/tournaments/ITournamentsQueries";
import ITeamQueries from "../../Domain/repositories/teams/ITeamQueries";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";

export default class TournamentRegistrationService implements ITournamentRegistrationService {
    public constructor(
        private readonly tournamentQueries: ITournamentsQueries,
        private readonly registrationQueries: ITournamentRegistrationsQueries,
        private readonly registrationCommands: ITournamentRegistrationsCommands,
        private readonly teamQueries: ITeamQueries,
        private readonly logger: ILoggerService
    ) {}

    public async registerTeam(tournamentId: number, teamId: number, userId: number): Promise<TournamentRegistration> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId) || !this.isValidId(userId)) {
            return new TournamentRegistration();
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.existsTournament(tournament)) {
            return new TournamentRegistration();
        }

        if (!this.canRegisterForTournament(tournament)) {
            return new TournamentRegistration();
        }

        const team = await this.teamQueries.findById(teamId);

        if (team.id === 0 || team.gameId !== tournament.gameId) {
            return new TournamentRegistration();
        }

        const isCaptain = await this.teamQueries.isCaptain(teamId, userId);

        if (!isCaptain) {
            return new TournamentRegistration();
        }

        const existingRegistration = await this.registrationQueries.findById(
            tournamentId,
            teamId
        );

        if (this.existsRegistration(existingRegistration)) {
            return new TournamentRegistration();
        }

        const registeredTeamsCount =
            (await this.registrationQueries.findByTournamentId(tournamentId)).length;

        if (registeredTeamsCount >= tournament.maxTeams) {
            return new TournamentRegistration();
        }

        const dto = new TournamentRegistrationDto(
            tournamentId,
            teamId,
            new Date(),
            TournamentRegistrationStatus.PENDING
        );

        const registration = new TournamentRegistration(
            dto.tournamentId,
            dto.teamId,
            dto.registeredAt,
            dto.status,
            0
        );

        const createdRegistration = await this.registrationCommands.create(registration);

        if (!this.existsRegistration(createdRegistration)) {
            this.logger.error(
                "TournamentRegistrationService",
                "registerTeam failed",
                `Team ${teamId} was not registered for tournament ${tournamentId}`
            );
        }

        return createdRegistration;
    }

    public async deregisterTeam(
        tournamentId: number,
        teamId: number
    ): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.existsTournament(tournament)) {
            return false;
        }

        if (!this.canDeregisterFromTournament(tournament)) {
            return false;
        }

        const existingRegistration = await this.registrationQueries.findById(
            tournamentId,
            teamId
        );

        if (!this.existsRegistration(existingRegistration)) {
            return false;
        }

        const deleted = await this.registrationCommands.delete(
            tournamentId,
            teamId
        );

        if (!deleted) {
            this.logger.error(
                "TournamentRegistrationService",
                "deregisterTeam failed",
                `Team ${teamId} was not deregistered from tournament ${tournamentId}`
            );
        }

        return deleted;
    }

    public async updateRegistrationStatus(
        tournamentId: number,
        teamId: number,
        status: TournamentRegistrationStatus
    ): Promise<boolean> {
        if (
            !this.isValidId(tournamentId) ||
            !this.isValidId(teamId) ||
            !this.isValidRegistrationStatus(status)
        ) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.existsTournament(tournament)) {
            return false;
        }

        const registration = await this.registrationQueries.findById(
            tournamentId,
            teamId
        );

        if (!this.existsRegistration(registration)) {
            return false;
        }

        registration.status = status;

        const updated = await this.registrationCommands.update(registration);

        if (!updated) {
            this.logger.error(
                "TournamentRegistrationService",
                "updateRegistrationStatus failed",
                `Registration status was not updated for tournament ${tournamentId} and team ${teamId}`
            );
        }

        return updated;
    }

    private existsTournament(tournament: Tournament): boolean {
        return tournament.id > 0;
    }

    private existsRegistration(registration: TournamentRegistration): boolean {
        return registration.tournamentId > 0 && registration.teamId > 0;
    }

    private isValidId(id: number): boolean {
        return Number.isInteger(id) && id > 0;
    }

    private isValidRegistrationStatus(status: TournamentRegistrationStatus): boolean {
        return Object.values(TournamentRegistrationStatus).includes(status);
    }

    private canRegisterForTournament(tournament: Tournament): boolean {
        const now = new Date();
        const registrationDeadline = new Date(tournament.registrationDeadline);

        return (
            tournament.status === TournamentStatus.REGISTRATION_OPEN &&
            registrationDeadline.getTime() > now.getTime()
        );
    }

    private canDeregisterFromTournament(tournament: Tournament): boolean {
        return (
            tournament.status === TournamentStatus.UPCOMING ||
            tournament.status === TournamentStatus.REGISTRATION_OPEN
        );
    }
}
