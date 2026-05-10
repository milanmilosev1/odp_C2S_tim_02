import MatchDto from "../../DTOs/match/MatchDto";
import { MatchStatus } from "../../enums/MatchStatus";
import Match from "../../models/Match";

export default interface IMatchCommands {
    updateResult(matchId: number, result: { homeScore: number; awayScore: number }): Promise<boolean>;

    addPlayer(matchId: number, userId: number): Promise<boolean>;

    updatePlayerPerformance(matchId: number, userId: number, notes: string): Promise<boolean>;

    removePlayer(matchId: number, userId: number): Promise<boolean>;
}

