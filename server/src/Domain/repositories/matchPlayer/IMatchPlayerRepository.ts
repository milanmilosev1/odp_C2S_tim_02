import MatchPlayer from "../../models/MatchPlayer";

export default interface IMatchPlayerRepository {
    findById(matchId: number, userId: number): Promise<MatchPlayer>;
    findAll(): Promise<MatchPlayer[]>;
    findByTeamId(teamId: number): Promise<MatchPlayer[]>;

    create(matchPlayer: MatchPlayer): Promise<MatchPlayer>;
    update(matchPlayer: MatchPlayer): Promise<boolean>;
    delete(matchId: number, userId: number): Promise<boolean>;
}