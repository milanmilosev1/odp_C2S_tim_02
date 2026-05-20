import TournamentDto from "../../Domain/DTOs/tournament/TournamentDto";
import { Tournament } from "../../Domain/models/Tournament";
import Match from "../../Domain/models/Match";
import TournamentRegistration from "../../Domain/models/TournamentRegistration";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import { TournamentFormat } from "../../Domain/enums/TournamentFormat";
import { TournamentRegistrationStatus } from "../../Domain/enums/TournamentRegistrationStatus";
import ITournamentService, { TournamentDetails, TournamentFilters } from "../../Domain/services/tournaments/ITournamentService";
import ITournamentsQueries from "../../Domain/repositories/tournaments/ITournamentsQueries";
import ITournamentsCommands from "../../Domain/repositories/tournaments/ITournamentsCommands";
import ITournamentRegistrationsQueries from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsQueries";
import IMatchQueries from "../../Domain/repositories/match/IMatchQueries";
import IMatchCommands from "../../Domain/repositories/match/IMatchCommands";
import IUserWatchlistCommands from "../../Domain/repositories/userWatchlist/IUserWatchlistCommands";
import IUserWatchlistQueries from "../../Domain/repositories/userWatchlist/IUserWatchlistQueries";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import UserWatchlist from "../../Domain/models/UserWatchlist";
export default class TournamentService implements ITournamentService {
    public constructor(
        private readonly tournamentQueries: ITournamentsQueries,
        private readonly tournamentCommands: ITournamentsCommands,
        private readonly registrationQueries: ITournamentRegistrationsQueries,
        private readonly matchQueries: IMatchQueries,
        private readonly matchCommands: IMatchCommands,
        private readonly watchlistQueries: IUserWatchlistQueries,
        private readonly watchlistCommands: IUserWatchlistCommands,
        private readonly logger: ILoggerService
    ) {}

    public async getAll(filters?: TournamentFilters): Promise<Tournament[]> {
        let tournaments: Tournament[];

        if (filters?.status && this.isValidStatus(filters.status)) {
            tournaments = await this.tournamentQueries.findByStatus(filters.status);
        } else if (filters?.gameId && this.isValidId(filters.gameId)) {
            tournaments = await this.tournamentQueries.findByGameId(filters.gameId);
        } else {
            tournaments = await this.tournamentQueries.findAll();
        }

        return this.applyFilters(tournaments, filters);
    }

    public async getById(id: number): Promise<TournamentDetails> {
        if (!this.isValidId(id)) {
            return this.emptyDetails();
        }

        const tournament = await this.tournamentQueries.findById(id);

        if (!this.exists(tournament)) {
            return this.emptyDetails();
        }

        const registrations = await this.registrationQueries.findByTournamentId(id);
        const matches = await this.matchQueries.findByTournamentId(id);

        return {
            tournament,
            registrations,
            matches
        };
    }

    public async create(dto: TournamentDto): Promise<Tournament> {
        const normalizedDto = this.normalizeDto(dto);
        if (!this.isValidTournamentDto(normalizedDto)) {
            return new Tournament();
        }

        const existingTournament = await this.tournamentQueries.findByName(normalizedDto.name);

        if (this.exists(existingTournament)) {
            return new Tournament();
        }

        return await this.tournamentCommands.create(normalizedDto);
    }

    public async update(id: number, dto: TournamentDto): Promise<boolean> {
        const normalizedDto = this.normalizeDto(dto);
        if (!this.isValidId(id) || !this.isValidTournamentDto(normalizedDto)) {
            return false;
        }

        const existingTournament = await this.tournamentQueries.findById(id);

        if (!this.exists(existingTournament)) {
            return false;
        }

        const tournamentWithSameName = await this.tournamentQueries.findByName(normalizedDto.name);

        if (this.exists(tournamentWithSameName) && tournamentWithSameName.id !== id) {
            return false;
        }

        const tournamentForUpdate = new Tournament(
            id,
            normalizedDto.name,
            normalizedDto.gameId,
            normalizedDto.format,
            normalizedDto.maxTeams,
            normalizedDto.minTeamSize,
            normalizedDto.prizePool,
            normalizedDto.registrationDeadline,
            normalizedDto.startDate,
            normalizedDto.status,
            existingTournament.createdAt
        );

        return await this.tournamentCommands.update(tournamentForUpdate);
    }

    public async delete(id: number): Promise<boolean> {
        if (!this.isValidId(id)) {
            return false;
        }

        const existingTournament = await this.tournamentQueries.findById(id);

        if (!this.exists(existingTournament)) {
            return false;
        }

        return await this.tournamentCommands.delete(id);
    }

    //TODO: Fix
    public async generateBracket(tournamentId: number): Promise<boolean> {
        if (!this.isValidId(tournamentId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        if (tournament.status === TournamentStatus.COMPLETED || tournament.status === TournamentStatus.CANCELLED) {
            return false;
        }

        const existingMatches = await this.matchQueries.findByTournamentId(tournamentId);

        if (existingMatches.length > 0) {
            return false;
        }

        const registrations = await this.registrationQueries.findByTournamentId(tournamentId);

        const confirmedRegistrations = registrations.filter(
            registration => registration.status === TournamentRegistrationStatus.CONFIRMED
        );

        if (confirmedRegistrations.length < 2) {
            return false;
        }

        const pairings = this.createFirstRoundPairings(confirmedRegistrations);

        if (pairings.length === 0) {
            return false;
        }

        for (const pairing of pairings) {
            const created = await this.matchCommands.createFromTournament(
                tournamentId,
                pairing.team1Id,
                pairing.team2Id,
                1,
                MatchStatus.SCHEDULED
            );

            if (!created) {
                return false;
            }
        }

        return true;
    }

    public async addToWatchlist(tournamentId: number, userId: number): Promise<boolean> {
    if (!this.isValidId(tournamentId) || !this.isValidId(userId)) {
        return false;
    }

    const tournament = await this.tournamentQueries.findById(tournamentId);

    if (!this.exists(tournament)) {
        return false;
    }

    const watchlistItem = await this.watchlistQueries.findByUserIdAndTournamentId(userId, tournamentId);

    if (watchlistItem.userId !== 0 && watchlistItem.tournamentId !== 0) {
        return false;
    }

    const newWatchlistItem = new UserWatchlist(
        userId,
        tournamentId,
        new Date()
    );

    const createdWatchlistItem = await this.watchlistCommands.create(newWatchlistItem);

    return createdWatchlistItem.userId !== 0 && createdWatchlistItem.tournamentId !== 0;
}

    public async removeFromWatchlist(tournamentId: number, userId: number): Promise<boolean> {
    if (!this.isValidId(tournamentId) || !this.isValidId(userId)) {
        return false;
    }

    const tournament = await this.tournamentQueries.findById(tournamentId);

    if (!this.exists(tournament)) {
        return false;
    }

    const watchlistItem = await this.watchlistQueries.findByUserIdAndTournamentId(userId, tournamentId);

    if (watchlistItem.userId === 0 || watchlistItem.tournamentId === 0) {
        return false;
    }

    return await this.watchlistCommands.delete(userId, tournamentId);
}

    private emptyDetails(): TournamentDetails {
        return {
            tournament: new Tournament(),
            registrations: [],
            matches: []
        };
    }

    private exists(tournament: Tournament): boolean {
        return tournament.id > 0;
    }

    private normalizeDto(dto?: TournamentDto | null): TournamentDto {
        const name = typeof dto?.name === "string" ? dto.name.trim() : "";
        const gameId = Number(dto?.gameId);
        const format = dto?.format as TournamentFormat;
        const maxTeams = Number(dto?.maxTeams);
        const minTeamSize = Number(dto?.minTeamSize);
        const prizePool = Number(dto?.prizePool);
        const registrationDeadline = this.toDate(dto?.registrationDeadline);
        const startDate = this.toDate(dto?.startDate);
        const status = dto?.status as TournamentStatus;

        return new TournamentDto(
            name,
            gameId,
            format,
            maxTeams,
            minTeamSize,
            prizePool,
            registrationDeadline,
            startDate,
            status
        );
    }

    private applyFilters(tournaments: Tournament[], filters?: TournamentFilters): Tournament[] {
        if (!filters) {
            return tournaments;
        }

        return tournaments.filter((tournament) => {
            const matchesGame = !filters.gameId || tournament.gameId === filters.gameId;
            const matchesStatus = !filters.status || tournament.status === filters.status;
            const matchesFormat = !filters.format || tournament.format === filters.format;

            return matchesGame && matchesStatus && matchesFormat;
        });
    }

    private isValidTournamentDto(dto: TournamentDto): boolean {
        if (!dto) {
            return false;
        }

        return (
            this.isValidName(dto.name) &&
            this.isValidId(dto.gameId) &&
            this.isValidFormat(dto.format) &&
            this.isValidMaxTeams(dto.maxTeams) &&
            this.isValidMinTeamSize(dto.minTeamSize) &&
            this.isValidPrizePool(dto.prizePool) &&
            this.isValidDate(dto.registrationDeadline) &&
            this.isValidDate(dto.startDate) &&
            this.isRegistrationBeforeStart(dto.registrationDeadline, dto.startDate) &&
            this.isValidStatus(dto.status)
        );
    }

    private isValidId(id: number): boolean {
        return Number.isInteger(id) && id > 0;
    }

    private isValidName(name: string): boolean {
        if (!name) {
            return false;
        }

        const trimmedName = name.trim();

        return trimmedName.length >= 3 && trimmedName.length <= 120;
    }

    private isValidMaxTeams(maxTeams: number): boolean {
        return Number.isInteger(maxTeams) && maxTeams >= 4 && maxTeams <= 256;
    }

    private isValidMinTeamSize(minTeamSize: number): boolean {
        return Number.isInteger(minTeamSize) && minTeamSize >= 1;
    }

    private isValidPrizePool(prizePool: number): boolean {
        return typeof prizePool === "number" && prizePool >= 0;
    }

    private isValidDate(date: Date | string): boolean {
        const parsed = this.toDate(date);
        return !isNaN(parsed.getTime());
    }

    private isRegistrationBeforeStart(registrationDeadline: Date | string, startDate: Date | string): boolean {
        const registration = this.toDate(registrationDeadline);
        const start = this.toDate(startDate);

        if (isNaN(registration.getTime()) || isNaN(start.getTime())) {
            return false;
        }

        return registration.getTime() < start.getTime();
    }

    private toDate(value: Date | string | null | undefined): Date {
        if (value instanceof Date) {
            return value;
        }

        if (typeof value === "string") {
            return new Date(value);
        }

        return new Date(NaN);
    }

    private isValidStatus(status: TournamentStatus): boolean {
        return Object.values(TournamentStatus).includes(status);
    }

    private isValidFormat(format: TournamentFormat): boolean {
        return Object.values(TournamentFormat).includes(format);
    }

    private createFirstRoundPairings(registrations: TournamentRegistration[]): { team1Id: number; team2Id: number }[] {
        const pairings: { team1Id: number; team2Id: number }[] = [];

        for (let i = 0; i < registrations.length - 1; i += 2) {
            pairings.push({
                team1Id: registrations[i].teamId,
                team2Id: registrations[i + 1].teamId
            });
        }

        return pairings;
    }
}
