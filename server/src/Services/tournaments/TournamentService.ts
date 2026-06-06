import TournamentDto from "../../Domain/DTOs/tournament/TournamentDto";
import { Tournament } from "../../Domain/models/Tournament";
import Match from "../../Domain/models/Match";
import TournamentRegistration from "../../Domain/models/TournamentRegistration";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import { TournamentFormat } from "../../Domain/enums/TournamentFormat";
import { TournamentRegistrationStatus } from "../../Domain/enums/TournamentRegistrationStatus";
import ITournamentService, {
    TournamentDetails,
    TournamentFilters
} from "../../Domain/services/tournaments/ITournamentService";
import ITournamentsQueries from "../../Domain/repositories/tournaments/ITournamentsQueries";
import ITournamentsCommands from "../../Domain/repositories/tournaments/ITournamentsCommands";
import ITournamentRegistrationsQueries from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsQueries";
import ITournamentRegistrationsCommands from "../../Domain/repositories/tournamentRegistration/ITournamentRegistrationsCommands";
import IMatchQueries from "../../Domain/repositories/match/IMatchQueries";
import IMatchCommands from "../../Domain/repositories/match/IMatchCommands";
import IMatchPlayerCommands from "../../Domain/repositories/matchPlayer/IMatchPlayerCommands";
import IAuditLogQueries from "../../Domain/repositories/auditLog/IAuditLogQueries";
import IUserWatchlistCommands from "../../Domain/repositories/userWatchlist/IUserWatchlistCommands";
import IUserWatchlistQueries from "../../Domain/repositories/userWatchlist/IUserWatchlistQueries";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import UserWatchlist from "../../Domain/models/UserWatchlist";
import MatchPlayer from "../../Domain/models/MatchPlayer";

export default class TournamentService implements ITournamentService {
    public constructor(
        private readonly tournamentQueries: ITournamentsQueries,
        private readonly tournamentCommands: ITournamentsCommands,
        private readonly registrationQueries: ITournamentRegistrationsQueries,
        private readonly registrationCommands: ITournamentRegistrationsCommands,
        private readonly matchQueries: IMatchQueries,
        private readonly matchCommands: IMatchCommands,
        private readonly matchPlayerCommands: IMatchPlayerCommands,
        private readonly auditLogQueries: IAuditLogQueries,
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
        } else if (filters?.format && this.isValidFormat(filters.format)) {
            tournaments = await this.tournamentQueries.findByFormat(filters.format);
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

        const existingTournament = await this.tournamentQueries.findByName(
            normalizedDto.name
        );

        if (this.exists(existingTournament)) {
            return new Tournament();
        }

        const tournament = new Tournament(
            0,
            normalizedDto.name,
            normalizedDto.gameId,
            normalizedDto.format,
            normalizedDto.maxTeams,
            normalizedDto.minTeamSize,
            normalizedDto.prizePool,
            normalizedDto.registrationDeadline,
            normalizedDto.startDate,
            normalizedDto.status,
            new Date(Date.now())
        );

        const createdTournament = await this.tournamentCommands.create(tournament);

        if (!this.exists(createdTournament)) {
            this.logger.error(
                "TournamentService",
                "create failed",
                `Tournament ${normalizedDto.name} was not created`
            );
        }

        return createdTournament;
    }

   public async update(id: number, dto: TournamentDto): Promise<boolean> {
    const normalizedDto = this.normalizeDto(dto);

    console.log("UPDATE ID:", id);
    console.log("RAW DTO:", dto);
    console.log("NORMALIZED DTO:", normalizedDto);
    console.log("VALID ID:", this.isValidId(id));
    console.log("VALID DTO:", this.isValidTournamentDto(normalizedDto));

    if (!this.isValidId(id)) {
        console.log("UPDATE FAILED: invalid id");
        return false;
    }

    if (!this.isValidTournamentDto(normalizedDto)) {
        console.log("UPDATE FAILED: invalid tournament dto");
        return false;
    }

    const existingTournament = await this.tournamentQueries.findById(id);

    if (!this.exists(existingTournament)) {
        console.log("UPDATE FAILED: tournament does not exist");
        return false;
    }

    const tournamentWithSameName = await this.tournamentQueries.findByName(
        normalizedDto.name
    );

    if (
        this.exists(tournamentWithSameName) &&
        tournamentWithSameName.id !== id
    ) {
        console.log("UPDATE FAILED: tournament with same name already exists");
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

    console.log("TOURNAMENT FOR UPDATE:", tournamentForUpdate);

    const updated = await this.tournamentCommands.update(tournamentForUpdate);

    if (!updated) {
        this.logger.error(
            "TournamentService",
            "update failed",
            `Tournament ${id} was not updated`
        );
    }

    return updated;
}
    public async delete(id: number): Promise<boolean> {
        if (!this.isValidId(id)) {
            return false;
        }

        const existingTournament = await this.tournamentQueries.findById(id);

        if (!this.exists(existingTournament)) {
            return false;
        }

        const matches = await this.matchQueries.findByTournamentId(id);

        for (const match of matches) {
            const deletedMatch = await this.matchCommands.delete(match.id);

            if (!deletedMatch) {
                this.logger.error(
                    "TournamentService",
                    "delete failed",
                    `Match ${match.id} was not deleted for tournament ${id}`
                );
                return false;
            }
        }

        const registrations = await this.registrationQueries.findByTournamentId(id);

        for (const registration of registrations) {
            const deletedRegistration = await this.registrationCommands.delete(
                registration.tournamentId,
                registration.teamId
            );

            if (!deletedRegistration) {
                this.logger.error(
                    "TournamentService",
                    "delete failed",
                    `Registration for team ${registration.teamId} was not deleted for tournament ${id}`
                );
                return false;
            }
        }

        const deleted = await this.tournamentCommands.delete(id);

        if (!deleted) {
            this.logger.error(
                "TournamentService",
                "delete failed",
                `Tournament ${id} was not deleted`
            );
        }

        return deleted;
    }

    public async generateBracket(tournamentId: number): Promise<boolean> {
        if (!this.isValidId(tournamentId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        if (tournament.format !== TournamentFormat.SINGLE_ELIMINATION) {
            return false;
        }

        if (tournament.status !== TournamentStatus.REGISTRATION_CLOSED) {
            return false;
        }

        const existingMatches = await this.matchQueries.findByTournamentId(
            tournamentId
        );

        if (existingMatches.length > 0) {
            return false;
        }

        const registrations = await this.registrationQueries.findByTournamentId(
            tournamentId
        );

        const confirmedRegistrations = registrations.filter(
            (registration) =>
                registration.status === TournamentRegistrationStatus.CONFIRMED
        );

        if (confirmedRegistrations.length < 2) {
            return false;
        }

        if (confirmedRegistrations.length % 2 !== 0) {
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

            if (!created || created.id === 0) {
                this.logger.error(
                    "TournamentService",
                    "generateBracket failed",
                    `Match was not created for tournament ${tournamentId}`
                );

                return false;
            }

            await this.populateMatchPlayersFromRegistrationRoster(created);
        }

        return true;
    }

    public async addToWatchlist(
        tournamentId: number,
        userId: number
    ): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(userId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        const existingWatchlistItem =
            await this.watchlistQueries.findByUserIdAndTournamentId(
                userId,
                tournamentId
            );

        if (this.watchlistItemExists(existingWatchlistItem)) {
            return false;
        }

        const newWatchlistItem = new UserWatchlist(
            userId,
            tournamentId,
            new Date()
        );

        const createdWatchlistItem = await this.watchlistCommands.create(
            newWatchlistItem
        );

        const created = this.watchlistItemExists(createdWatchlistItem);

        if (!created) {
            this.logger.error(
                "TournamentService",
                "addToWatchlist failed",
                `User ${userId} was not added to watchlist for tournament ${tournamentId}`
            );
        }

        return created;
    }

    public async getWatchedTournaments(userId: number): Promise<Tournament[]> {
    if (!this.isValidId(userId)) {
        return [];
    }

    const watchlistItems = await this.watchlistQueries.findByUserId(userId);
    const tournaments: Tournament[] = [];

    for (const item of watchlistItems) {
        const tournament = await this.tournamentQueries.findById(item.tournamentId);

        if (this.exists(tournament)) {
            tournaments.push(tournament);
        }
    }

    return tournaments;
}

    public async removeFromWatchlist(
        tournamentId: number,
        userId: number
    ): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(userId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        const existingWatchlistItem =
            await this.watchlistQueries.findByUserIdAndTournamentId(
                userId,
                tournamentId
            );

        if (!this.watchlistItemExists(existingWatchlistItem)) {
            return false;
        }

        const removed = await this.watchlistCommands.delete(userId, tournamentId);

        if (!removed) {
            this.logger.error(
                "TournamentService",
                "removeFromWatchlist failed",
                `User ${userId} was not removed from watchlist for tournament ${tournamentId}`
            );
        }

        return removed;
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

    private watchlistItemExists(userWatchlist: UserWatchlist): boolean {
        return userWatchlist.userId > 0 && userWatchlist.tournamentId > 0;
    }

    private normalizeDto(dto?: TournamentDto): TournamentDto {
        const name = typeof dto?.name === "string" ? dto.name.trim() : "";
        const gameId = Number(dto?.gameId);
        const format = this.normalizeTournamentFormat(dto?.format);
        const maxTeams = Number(dto?.maxTeams);
        const minTeamSize = Number(dto?.minTeamSize);
        const prizePool = Number(dto?.prizePool);
        const registrationDeadline = dto?.registrationDeadline;
        const startDate = dto?.startDate;
        const status = this.normalizeTournamentStatus(dto?.status);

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

    private applyFilters(
        tournaments: Tournament[],
        filters?: TournamentFilters
    ): Tournament[] {
        if (!filters) {
            return tournaments;
        }

        return tournaments.filter((tournament) => {
            const matchesGame =
                !filters.gameId || tournament.gameId === filters.gameId;

            const matchesStatus =
                !filters.status || tournament.status === filters.status;

            const matchesFormat =
                !filters.format || tournament.format === filters.format;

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
            this.isRegistrationBeforeStart(
                dto.registrationDeadline,
                dto.startDate
            ) &&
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
        return typeof prizePool === "number" && !Number.isNaN(prizePool) && prizePool >= 0;
    }

    private isValidDate(date: Date | string): boolean {
        const parsed = this.toDate(date);

        return !Number.isNaN(parsed.getTime());
    }

    private isRegistrationBeforeStart(
        registrationDeadline: Date | string,
        startDate: Date | string
    ): boolean {
        const registration = this.toDate(registrationDeadline);
        const start = this.toDate(startDate);

        if (
            Number.isNaN(registration.getTime()) ||
            Number.isNaN(start.getTime())
        ) {
            return false;
        }

        return registration.getTime() < start.getTime();
    }

    private toDate(value: Date | string): Date {
        if (value instanceof Date) {
            return value;
        }

        if (typeof value === "string") {
            return new Date(value);
        }

        return new Date(NaN);
    }

    private normalizeTournamentFormat(format: string | undefined): TournamentFormat {
        const rawFormat = format ?? "";

        if (Object.values(TournamentFormat).includes(rawFormat as TournamentFormat)) {
            return rawFormat as TournamentFormat;
        }

        return TournamentFormat[rawFormat as keyof typeof TournamentFormat] ?? rawFormat as TournamentFormat;
    }

    private normalizeTournamentStatus(status: string | undefined): TournamentStatus {
        const rawStatus = status ?? "";

        if (Object.values(TournamentStatus).includes(rawStatus as TournamentStatus)) {
            return rawStatus as TournamentStatus;
        }

        return TournamentStatus[rawStatus as keyof typeof TournamentStatus] ?? rawStatus as TournamentStatus;
    }

    private isValidStatus(status: TournamentStatus): boolean {
        return Object.values(TournamentStatus).includes(status);
    }

    private isValidFormat(format: TournamentFormat): boolean {
        return Object.values(TournamentFormat).includes(format);
    }

    private createFirstRoundPairings(
        registrations: TournamentRegistration[]
    ): { team1Id: number; team2Id: number }[] {
        const pairings: { team1Id: number; team2Id: number }[] = [];

        for (let i = 0; i < registrations.length - 1; i += 2) {
            pairings.push({
                team1Id: registrations[i].teamId,
                team2Id: registrations[i + 1].teamId
            });
        }

        return pairings;
    }

    private async populateMatchPlayersFromRegistrationRoster(match: Match): Promise<void> {
        await this.populateTeamMatchPlayers(match, match.team1Id);
        await this.populateTeamMatchPlayers(match, match.team2Id);
    }

    private async populateTeamMatchPlayers(match: Match, teamId: number): Promise<void> {
        const roster = await this.auditLogQueries.findLatestTournamentRegistrationRoster(
            match.tournamentId,
            teamId
        );

        if (!roster) {
            return;
        }

        for (const playerId of roster.playerIds) {
            await this.matchPlayerCommands.create(
                new MatchPlayer(match.id, playerId, teamId, "")
            );
        }
    }
}
