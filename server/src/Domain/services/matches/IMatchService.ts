import Match from "../../models/Match";
import { MatchStatus } from "../../enums/MatchStatus";

export default interface IMatchService {
    updateResult(matchId: number, result: string): Promise<boolean>;
    getMatchesByTournamentId(tournamentId: number): Promise<Match[]>;
    getById(id: number): Promise<Match>;
    createFromTournament(tournamentId: number, team1Id: number, team2Id: number, round: number, status: MatchStatus): Promise<boolean>;
}