import Match from "../../models/Match";
import { MatchStatus } from "../../enums/MatchStatus";

export default interface IMatchService {
    updateResult(matchId: number,winnerId: number,score: string): Promise<boolean>;

    updateSchedule(matchId: number, scheduledAt: Date): Promise<boolean>;


    getMatchesByTournamentId(tournamentId: number): Promise<Match[]>;

    getById(id: number): Promise<Match>;

    getLiveMatchesForUser(userId: number): Promise<Match[]>;

    createFromTournament(tournamentId: number,team1Id: number,team2Id: number,round: number,status: MatchStatus): Promise<Match>;
}
