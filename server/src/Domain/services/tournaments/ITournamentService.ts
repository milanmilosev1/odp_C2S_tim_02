import TournamentDto from "../../DTOs/tournament/TournamentDto";
import { Tournament } from "../../models/Tournament";
import Match from "../../models/Match";
import TournamentRegistration from "../../models/TournamentRegistration";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { TournamentFormat } from "../../enums/TournamentFormat";
import { TournamentRegistrationStatus } from "../../enums/TournamentRegistrationStatus";

export interface TournamentFilters {
    gameId?: number;
    status?: TournamentStatus;
    format?: TournamentFormat;
}

export interface TournamentDetails {
    tournament: Tournament;
    registrations: TournamentRegistration[];
    matches: Match[];
}

export default interface ITournamentService {
    getAll(filters?: TournamentFilters): Promise<Tournament[]>;

    getById(id: number): Promise<TournamentDetails>;

    create(dto: TournamentDto): Promise<Tournament>;

    update(id: number, dto: TournamentDto): Promise<boolean>;

    delete(id: number): Promise<boolean>;

    registerTeam(tournamentId: number, teamId: number): Promise<boolean>;

    unregisterTeam(tournamentId: number, teamId: number): Promise<boolean>;

    updateRegistrationStatus(tournamentId: number, teamId: number, status: TournamentRegistrationStatus): Promise<boolean>;

    generateBracket(tournamentId: number): Promise<boolean>;

    addToWatchlist(tournamentId: number, userId: number): Promise<boolean>;

    removeFromWatchlist(tournamentId: number, userId: number): Promise<boolean>;
}