import MatchDto from "../../DTOs/match/MatchDto";
import Match from "../../models/Match";

export interface IMatchService{
    getAll(tournamentId : number) : Promise<Match[]>;
    getById(id : number) : Promise<Match>;
    updateResult(matchId : number , result : {homeScore : number, awayScore : number}) : Promise<boolean>;
    addPlayer(matchId : number, userId : number) : Promise<boolean>;
    updatePlayerPerformance(matchId : number, userId : number, notes : string) : Promise<boolean>;
    removePlayer(matchId : number, userId : number) : Promise<boolean>;
}