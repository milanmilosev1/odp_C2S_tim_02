import CreateMatchPlayerDto from "../../DTOs/matchPlayer/CreateMatchPlayerDto";
import UpdateMatchPlayerDto from "../../DTOs/matchPlayer/UpdateMatchPlayerDto";
import MatchPlayer from "../../models/MatchPlayer";

export default interface IMatchPlayerService {
    addMatchPlayer(dto: CreateMatchPlayerDto,captainId: number): Promise<MatchPlayer>;
    updatePerformanceNotes(dto: UpdateMatchPlayerDto,captainId: number): Promise<MatchPlayer>;
    removePlayerFromMatch(matchId: number,playerId: number,captainId: number): Promise<boolean>;
    getPlayersByMatchId(matchId: number): Promise<MatchPlayer[]>;
}