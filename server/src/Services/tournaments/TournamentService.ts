import TournamentDto from "../../Domain/DTOs/tournament/TournamentDto";
import {Tournament} from "../../Domain/models/Tournament";
import ITournamentCommands from "../../Domain/repositories/tournaments/ITournamentsCommands";
import ITournamentQueries from "../../Domain/repositories/tournaments/ITournamentsQueries";
import { ITournamentService } from "../../Domain/services/tournaments/ITournamentService";

export default class TournamentService implements ITournamentService {
    public constructor(
        private readonly tournamentCommands: ITournamentCommands,
        private readonly tournamentQueries: ITournamentQueries
    ) {}

    async getAll(): Promise<Tournament[]> {
        return await this.tournamentQueries.findAll();
    }

    async getById(id: number): Promise<Tournament> {
        return await this.tournamentQueries.findById(id);
    }

    async add(dto: TournamentDto): Promise<Tournament> {
        return await this.tournamentCommands.create(dto);
    }

    async update(id: number, newTournament: Tournament): Promise<boolean> {
        return await this.tournamentCommands.update( newTournament);
    }

    async delete(id: number): Promise<boolean> {
        return await this.tournamentCommands.delete(id);
    }

    async register(teamId: number, tournamentId: number): Promise<boolean> {
        return await this.tournamentCommands.register(teamId, tournamentId);
    }

    async deregister(teamId: number, tournamentId: number): Promise<boolean> {
        return await this.tournamentCommands.deregister(teamId, tournamentId);
    }

    async confirmRegistration(teamId: number,tournamentId: number,accepted: boolean): Promise<boolean> {
        return await this.tournamentCommands.confirmRegistration(
            teamId,
            tournamentId,
            accepted
        );
    }

    async generateBracket(tournamentId: number): Promise<boolean> {
        return await this.tournamentCommands.generateBracket(tournamentId);
    }

    async addToWatchlist(tournamentId: number): Promise<boolean> {
        return await this.tournamentCommands.addToWatchlist(tournamentId);
    }

    async removeFromWatchlist(tournamentId: number): Promise<boolean> {
        return await this.tournamentCommands.removeFromWatchlist(tournamentId);
    }
}