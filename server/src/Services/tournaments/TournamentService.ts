import { ResultSetHeader, RowDataPacket } from "mysql2";
import TournamentDto from "../../Domain/DTOs/tournament/TournamentDto";
import { Tournament } from "../../Domain/models/Tournament";
import TournamentRegistration from "../../Domain/models/TournamentRegistration";
import Match from "../../Domain/models/Match";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import { TournamentFormat } from "../../Domain/enums/TournamentFormat";
import { TournamentRegistrationStatus } from "../../Domain/enums/TournamentRegistrationStatus";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import ITournamentService, { TournamentDetails, TournamentFilters } from "../../Domain/services/tournaments/ITournamentService";
import ITournamentsQueries from "../../Domain/repositories/tournaments/ITournamentsQueries";
import ITournamentsCommands from "../../Domain/repositories/tournaments/ITournamentsCommands";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../Database/connection/DbConnectionPool";

export default class TournamentService implements ITournamentService {
    public constructor(
        private readonly tournamentQueries: ITournamentsQueries,
        private readonly tournamentCommands: ITournamentsCommands,
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async getAll(filters?: TournamentFilters): Promise<Tournament[]> {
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

    async getById(id: number): Promise<TournamentDetails> {
        if (!this.isValidId(id)) {
            return {
                tournament: new Tournament(),
                registrations: [],
                matches: []
            };
        }

        const tournament = await this.tournamentQueries.findById(id);

        if (!this.exists(tournament)) {
            return {
                tournament: new Tournament(),
                registrations: [],
                matches: []
            };
        }

        const registrations = await this.findRegistrationsByTournamentId(id);
        const matches = await this.findMatchesByTournamentId(id);

        return {
            tournament,
            registrations,
            matches
        };
    }

    async create(dto: TournamentDto): Promise<Tournament> {
        if (!this.isValidTournamentDto(dto)) {
            return new Tournament();
        }

        const existingTournament = await this.tournamentQueries.findByName(dto.name.trim());

        if (this.exists(existingTournament)) {
            return new Tournament();
        }

        const normalizedDto = this.normalizeDto(dto);
        const createdTournament = await this.tournamentCommands.create(normalizedDto);

        if (!this.exists(createdTournament)) {
            this.logger.error("TournamentService", "create failed", "Tournament was not created");
        }

        return createdTournament;
    }

    async update(id: number, dto: TournamentDto): Promise<boolean> {
        if (!this.isValidId(id) || !this.isValidTournamentDto(dto)) {
            return false;
        }

        const existingTournament = await this.tournamentQueries.findById(id);

        if (!this.exists(existingTournament)) {
            return false;
        }

        const tournamentWithSameName = await this.tournamentQueries.findByName(dto.name.trim());

        if (this.exists(tournamentWithSameName) && tournamentWithSameName.id !== id) {
            return false;
        }

        const normalizedDto = this.normalizeDto(dto);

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

    async delete(id: number): Promise<boolean> {
        if (!this.isValidId(id)) {
            return false;
        }

        const existingTournament = await this.tournamentQueries.findById(id);

        if (!this.exists(existingTournament)) {
            return false;
        }

        return await this.tournamentCommands.delete(id);
    }

    async registerTeam(tournamentId: number, teamId: number): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        if (!this.canRegisterForTournament(tournament)) {
            return false;
        }

        const alreadyRegistered = await this.isTeamRegistered(tournamentId, teamId);

        if (alreadyRegistered) {
            return false;
        }

        const registeredTeamsCount = await this.countRegistrationsByTournamentId(tournamentId);

        if (registeredTeamsCount >= tournament.maxTeams) {
            return false;
        }

        return await this.insertTournamentRegistration(tournamentId, teamId);
    }

    async unregisterTeam(tournamentId: number, teamId: number): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        if (tournament.status === TournamentStatus.ONGOING || tournament.status === TournamentStatus.COMPLETED) {
            return false;
        }

        return await this.deleteTournamentRegistration(tournamentId, teamId);
    }

    async updateRegistrationStatus(tournamentId: number, teamId: number, status: TournamentRegistrationStatus): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(teamId) || !this.isValidRegistrationStatus(status)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        const registered = await this.isTeamRegistered(tournamentId, teamId);

        if (!registered) {
            return false;
        }

        return await this.updateTournamentRegistrationStatus(tournamentId, teamId, status);
    }

    async generateBracket(tournamentId: number): Promise<boolean> {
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

        const existingMatches = await this.findMatchesByTournamentId(tournamentId);

        if (existingMatches.length > 0) {
            return false;
        }

        const confirmedRegistrations = await this.findConfirmedRegistrationsByTournamentId(tournamentId);

        if (confirmedRegistrations.length < 2) {
            return false;
        }

        const pairings = this.createFirstRoundPairings(confirmedRegistrations);

        if (pairings.length === 0) {
            return false;
        }

        return await this.insertFirstRoundMatches(tournamentId, pairings);
    }

    async addToWatchlist(tournamentId: number, userId: number): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(userId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        const alreadyWatching = await this.isTournamentInWatchlist(tournamentId, userId);

        if (alreadyWatching) {
            return false;
        }

        return await this.insertWatchlistItem(tournamentId, userId);
    }

    async removeFromWatchlist(tournamentId: number, userId: number): Promise<boolean> {
        if (!this.isValidId(tournamentId) || !this.isValidId(userId)) {
            return false;
        }

        const tournament = await this.tournamentQueries.findById(tournamentId);

        if (!this.exists(tournament)) {
            return false;
        }

        return await this.deleteWatchlistItem(tournamentId, userId);
    }

    // Helper funkcije su namerno na dnu servisa

    private exists(tournament: Tournament): boolean {
        return tournament.id > 0;
    }

    private normalizeDto(dto: TournamentDto): TournamentDto {
        return new TournamentDto(
            dto.name.trim(),
            dto.gameId,
            dto.format,
            dto.maxTeams,
            dto.minTeamSize,
            dto.prizePool,
            dto.registrationDeadline,
            dto.startDate,
            dto.status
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

    private isValidDate(date: Date): boolean {
        return date instanceof Date && !isNaN(date.getTime());
    }

    private isRegistrationBeforeStart(registrationDeadline: Date, startDate: Date): boolean {
        return registrationDeadline.getTime() < startDate.getTime();
    }

    private isValidStatus(status: TournamentStatus): boolean {
        return Object.values(TournamentStatus).includes(status);
    }

    private isValidFormat(format: TournamentFormat): boolean {
        return Object.values(TournamentFormat).includes(format);
    }

    private isValidRegistrationStatus(status: TournamentRegistrationStatus): boolean {
        return Object.values(TournamentRegistrationStatus).includes(status);
    }

    private canRegisterForTournament(tournament: Tournament): boolean {
        const now = new Date();

        return (
            tournament.status === TournamentStatus.REGISTRATION_OPEN &&
            tournament.registrationDeadline.getTime() > now.getTime()
        );
    }

    private mapRegistration(row: RowDataPacket): TournamentRegistration {
        return new TournamentRegistration(
            row.tournamentId,
            row.teamId,
            new Date(row.registeredAt),
            row.status as TournamentRegistrationStatus,
            row.seed
        );
    }

    private mapMatch(row: RowDataPacket): Match {
        return new Match(
            row.id,
            row.tournamentId,
            row.team1Id,
            row.team2Id,
            row.winnerId,
            row.score,
            row.round,
            row.status as MatchStatus,
            row.scheduledAt ? new Date(row.scheduledAt) : null,
            row.playedAt ? new Date(row.playedAt) : null,
            new Date(row.createdAt)
        );
    }

    private async findRegistrationsByTournamentId(tournamentId: number): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT tournamentId, teamId, registeredAt, status, seed
                 FROM tournamentRegistrations
                 WHERE tournamentId = ?
                 ORDER BY registeredAt ASC`,
                [tournamentId]
            );

            return rows.map((row: RowDataPacket) => this.mapRegistration(row));
        } catch (err) {
            this.logger.error("TournamentService", "findRegistrationsByTournamentId failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    private async findConfirmedRegistrationsByTournamentId(tournamentId: number): Promise<TournamentRegistration[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT tournamentId, teamId, registeredAt, status, seed
                 FROM tournamentRegistrations
                 WHERE tournamentId = ? AND status = ?
                 ORDER BY COALESCE(seed, 999999), registeredAt ASC`,
                [tournamentId, TournamentRegistrationStatus.CONFIRMED]
            );

            return rows.map((row: RowDataPacket) => this.mapRegistration(row));
        } catch (err) {
            this.logger.error("TournamentService", "findConfirmedRegistrationsByTournamentId failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    private async findMatchesByTournamentId(tournamentId: number): Promise<Match[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT *
                 FROM matches
                 WHERE tournamentId = ?
                 ORDER BY round ASC, id ASC`,
                [tournamentId]
            );

            return rows.map((row: RowDataPacket) => this.mapMatch(row));
        } catch (err) {
            this.logger.error("TournamentService", "findMatchesByTournamentId failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    private async isTeamRegistered(tournamentId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return false;
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT tournamentId
                 FROM tournamentRegistrations
                 WHERE tournamentId = ? AND teamId = ?`,
                [tournamentId, teamId]
            );

            return rows.length > 0;
        } catch (err) {
            this.logger.error("TournamentService", "isTeamRegistered failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async countRegistrationsByTournamentId(tournamentId: number): Promise<number> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return 0;
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT COUNT(*) AS total
                 FROM tournamentRegistrations
                 WHERE tournamentId = ?`,
                [tournamentId]
            );

            return Number(rows[0]?.total ?? 0);
        } catch (err) {
            this.logger.error("TournamentService", "countRegistrationsByTournamentId failed", err);
            return 0;
        } finally {
            res.conn.release();
        }
    }

    private async insertTournamentRegistration(tournamentId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO tournamentRegistrations (tournamentId, teamId, status)
                 VALUES (?, ?, ?)`,
                [tournamentId, teamId, TournamentRegistrationStatus.PENDING]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentService", "insertTournamentRegistration failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async deleteTournamentRegistration(tournamentId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM tournamentRegistrations
                 WHERE tournamentId = ? AND teamId = ?`,
                [tournamentId, teamId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentService", "deleteTournamentRegistration failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async updateTournamentRegistrationStatus(tournamentId: number, teamId: number, status: TournamentRegistrationStatus): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE tournamentRegistrations
                 SET status = ?
                 WHERE tournamentId = ? AND teamId = ?`,
                [status, tournamentId, teamId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentService", "updateTournamentRegistrationStatus failed", err);
            return false;
        } finally {
            res.conn.release();
        }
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

    private async insertFirstRoundMatches(tournamentId: number, pairings: { team1Id: number; team2Id: number }[]): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            for (const pairing of pairings) {
                await res.conn.execute<ResultSetHeader>(
                    `INSERT INTO matches (tournamentId, team1Id, team2Id, round, status)
                     VALUES (?, ?, ?, ?, ?)`,
                    [tournamentId, pairing.team1Id, pairing.team2Id, 1, MatchStatus.SCHEDULED]
                );
            }

            return true;
        } catch (err) {
            this.logger.error("TournamentService", "insertFirstRoundMatches failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async isTournamentInWatchlist(tournamentId: number, userId: number): Promise<boolean> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return false;
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT userId
                 FROM userWatchlist
                 WHERE tournamentId = ? AND userId = ?`,
                [tournamentId, userId]
            );

            return rows.length > 0;
        } catch (err) {
            this.logger.error("TournamentService", "isTournamentInWatchlist failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async insertWatchlistItem(tournamentId: number, userId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO userWatchlist (userId, tournamentId)
                 VALUES (?, ?)`,
                [userId, tournamentId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentService", "insertWatchlistItem failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async deleteWatchlistItem(tournamentId: number, userId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM userWatchlist
                 WHERE userId = ? AND tournamentId = ?`,
                [userId, tournamentId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TournamentService", "deleteWatchlistItem failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }
}