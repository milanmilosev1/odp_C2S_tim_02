import MatchDto from "../../DTOs/match/MatchDto";
import Match from "../../models/Match";
import { MatchStatus } from "../../enums/MatchStatus";

export default interface IMatchCommands {
    create(dto: MatchDto): Promise<Match>;

    createFromTournament(tournamentId: number, team1Id: number, team2Id: number, round: number, status: MatchStatus): Promise<boolean>;

    update(match: Match): Promise<boolean>;

    delete(id: number): Promise<boolean>;
}