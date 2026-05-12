import Match from "../../models/Match";

export default interface IMatchService {
    updateResult(matchId: number, result: string): Promise<boolean>;
    getMatchesByTournamentId(tournamentId: number): Promise<Match[]>;
    getById(id: number): Promise<Match>;
}