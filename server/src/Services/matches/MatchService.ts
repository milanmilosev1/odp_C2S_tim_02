import IMatchService from "../../Domain/services/matches/IMatchService";
import IMatchQueries from "../../Domain/repositories/match/IMatchQueries";
import IMatchCommands from "../../Domain/repositories/match/IMatchCommands";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import Match from "../../Domain/models/Match";

export default class MatchService implements IMatchService {
    public constructor(
        private readonly matchQueries: IMatchQueries,
        private readonly matchCommands: IMatchCommands,
        private readonly logger: ILoggerService
    ) {}

    async createFromTournament(tournamentId: number, team1Id: number, team2Id: number, round: number, status: MatchStatus): Promise<boolean> {
        return await this.matchCommands.createFromTournament(tournamentId, team1Id, team2Id, round, status);
    }

    async updateResult(matchId: number, result: string): Promise<boolean> {
        let match = await this.matchQueries.findById(matchId)
        if(match.id === 0){
            this.logger.info("Match service", "Match not found");
            return false;
        }
        match.score = result;
        return await this.matchCommands.update(match);
    }

    async getMatchesByTournamentId(tournamentId: number): Promise<Match[]> {
        let matches = await this.matchQueries.findByTournamentId(tournamentId);
        if(matches.length === 0){
            this.logger.info("Match service", "No matches linked to this tournament");
        }

        return matches;
    }
    
    async getById(id: number): Promise<Match> {
        let match = await this.matchQueries.findById(id);
        if(match.id === 0){
            this.logger.info("Match service", "Match not found");
        }

        return match;
    }
}