import TournamentRegistration from "../../Domain/models/TournamentRegistration";
import TournamentRegistrationDto from "../../Domain/DTOs/tournamentRegistration/TournamentRegistrationDto";
import { TournamentRegistrationStatus } from "../../Domain/enums/TournamentRegistrationStatus";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import ITournamentRegistrationService from "../../Domain/services/tournamentRegistration/ITournamentRegistrationService";
import ITournamentRegistrationsCommands from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsCommands";
import ITournamentRegistrationsQueries from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsQueries";
import ITournamentsQueries from "../../Domain/repositories/tournaments/ITournamentsQueries";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";

export default class TournamentRegistrationService implements ITournamentRegistrationService {
    public constructor(
        private readonly tournamentQueries: ITournamentsQueries,
        private readonly registrationQueries: ITournamentRegistrationsQueries,
        private readonly registrationCommands: ITournamentRegistrationsCommands,
        private readonly logger: ILoggerService
    ) {}

    public async registerTeam(tournamentId: number, teamId: number): Promise<TournamentRegistration> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId)) {
            return new TournamentRegistration();
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (tournament.id === 0) {
            return new TournamentRegistration();
        }

        if (!this.canRegisterForTournament(tournament)) {
            return new TournamentRegistration();
        }

        const existingRegistration = await this.registrationQueries.findById(tournamentId, teamId);

        if (existingRegistration.tournamentId !== 0 && existingRegistration.teamId !== 0) {
            return new TournamentRegistration();
        }

        const registeredTeamsCount = await this.registrationQueries.countByTournamentId(tournamentId);

        if (registeredTeamsCount >= tournament.maxTeams) {
            return new TournamentRegistration();
        }

        const dto = new TournamentRegistrationDto(
            tournamentId,
            teamId,
            new Date(),
            TournamentRegistrationStatus.PENDING
        );

        return await this.registrationCommands.create(dto);
    }

    public async deregisterTeam(tournamentId: number, teamId: number): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (tournament.id === 0) {
            return false;
        }

        if (tournament.status === TournamentStatus.ONGOING || tournament.status === TournamentStatus.COMPLETED) {
            return false;
        }

        const existingRegistration = await this.registrationQueries.findById(tournamentId, teamId);

        if (existingRegistration.tournamentId === 0 || existingRegistration.teamId === 0) {
            return false;
        }

        return await this.registrationCommands.delete(tournamentId, teamId);
    }

    public async updateRegistrationStatus(tournamentId: number, teamId: number, status: TournamentRegistrationStatus): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId) || !this.isValidRegistrationStatus(status)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (tournament.id === 0) {
            return false;
        }

        const registration = await this.registrationQueries.findById(tournamentId, teamId);

        if (registration.tournamentId === 0 || registration.teamId === 0) {
            return false;
        }

        registration.status = status;

        return await this.registrationCommands.update(registration);
    }

    private isValidId(id: number): boolean {
        return Number.isInteger(id) && id > 0;
    }

    private isValidRegistrationStatus(status: TournamentRegistrationStatus): boolean {
        return Object.values(TournamentRegistrationStatus).includes(status);
    }

    private canRegisterForTournament(tournament: any): boolean {
        const now = new Date();

        return (
            tournament.status === TournamentStatus.REGISTRATION_OPEN &&
            tournament.registrationDeadline.getTime() > now.getTime()
        );
    }
}