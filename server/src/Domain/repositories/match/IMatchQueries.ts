import MatchDto from "../../DTOs/match/MatchDto";
import { MatchStatus } from "../../enums/MatchStatus";
import Match from "../../models/Match";


export default interface IMatchQueries {
    findAllByTournament(tournamentId: number): Promise<Match[]>;

    findById(id: number): Promise<Match>;
}