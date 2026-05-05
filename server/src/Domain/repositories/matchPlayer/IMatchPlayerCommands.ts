import MatchPlayer from "../../models/MatchPlayer";

export default interface IMatchPlayerCommands {
    create(matchPlayer: MatchPlayer): Promise<MatchPlayer>;
    update(matchPlayer: MatchPlayer): Promise<boolean>;
    delete(matchId: number, userId: number): Promise<boolean>;
}