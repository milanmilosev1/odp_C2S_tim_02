import { MatchStatus } from "../../enums/MatchStatus";
import Match from "../../models/Match";

export default interface IMatchQueries {
    findById(id: number): Promise<Match>;

    findAll(): Promise<Match[]>;

    findByTournamentId(tournamentId: number): Promise<Match[]>;

    findByTournamentAndRound(tournamentId: number, round: number): Promise<Match[]>;

    findByTeamId(teamId: number): Promise<Match[]>;

    findByStatus(status: MatchStatus): Promise<Match[]>;

    findLiveMatchesByUserId(userId: number): Promise<Match[]>;
}