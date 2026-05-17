import MatchPlayer from "../../models/MatchPlayer";

export default interface IMatchPlayerQueries {
    findById(matchId: number, userId: number): Promise<MatchPlayer>;
    findAll(): Promise<MatchPlayer[]>;
    findByMatchId(matchId: number): Promise<MatchPlayer[]>;
    findByTeamId(teamId: number): Promise<MatchPlayer[]>;
}