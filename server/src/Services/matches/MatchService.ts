import MatchDto from "../../Domain/DTOs/match/MatchDto";
import Match from "../../Domain/models/Match";
import { IMatchService } from "../../Domain/services/matches/IMatchService";
import IMatchCommands from "../../Domain/repositories/match/IMatchCommands";
import IMatchQueries from "../../Domain/repositories/match/IMatchQueries";

export default class MatchService implements IMatchService {
     public constructor(
         private readonly matchCommands: IMatchCommands,
         private readonly matchQueries: IMatchQueries
     ) {}

     async getAll(): Promise<Match[]> {
         return await this.matchQueries.findAll();
     }

     async getById(id: number): Promise<Match> {
         return await this.matchQueries.findById(id);
     }

     async updateResult(matchId: number,result: { homeScore: number; awayScore: number }): Promise<boolean> {
         //return await this.matchCommands.updateResult(matchId, result);
         return false;
     }

     async addPlayer(matchId: number, userId: number): Promise<boolean> {
        // return await this.matchCommands.addPlayer(matchId, userId);
        return false;
     }

     async updatePlayerPerformance(matchId: number,userId: number,notes: string): Promise<boolean> {
         //return await this.matchCommands.updatePlayerPerformance(matchId,userId,notes);
         return false;
        }



     async removePlayer(matchId: number, userId: number): Promise<boolean> {
         //return await this.matchCommands.removePlayer(matchId, userId);
         return false;   //fix this
        }
}