import CreateMatchPlayerDto from "../../DTOs/matchPlayer/CreateMatchPlayerDto";
import UpdateMatchPlayerDto from "../../DTOs/matchPlayer/UpdateMatchPlayerDto";
import MatchPlayer from "../../models/MatchPlayer";

export default interface IMatchPlayerService {
    addMatchPlayer(dto: CreateMatchPlayerDto): Promise<MatchPlayer>
    updatePerfomanceNotes(dto: UpdateMatchPlayerDto): Promise<MatchPlayer>
    removePlayerFromMatch(matchId: number, playerId: number): Promise<boolean>
}