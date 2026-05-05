import MatchDto from "../../DTOs/match/MatchDto";
import { MatchStatus } from "../../enums/MatchStatus";
import Match from "../../models/Match";

export default interface IMatchCommands{
    create(dto: MatchDto): Promise<Match>;
    update(match: Match): Promise<boolean>;
    delete(id: number): Promise<boolean>;
    schedule(id: number, scheduledAt: Date): Promise<boolean>;
    start(id: number): Promise<boolean>;
    complete(id: number, winnerId: number, score: string, playedAt?: Date): Promise<boolean>;
}

