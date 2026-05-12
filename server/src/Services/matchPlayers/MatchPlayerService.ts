import { match } from "node:assert";
import CreateMatchPlayerDto from "../../Domain/DTOs/matchPlayer/CreateMatchPlayerDto";
import UpdateMatchPlayerDto from "../../Domain/DTOs/matchPlayer/UpdateMatchPlayerDto";
import MatchPlayer from "../../Domain/models/MatchPlayer";
import IMatchPlayerCommands from "../../Domain/repositories/matchPlayer/IMatchPlayerCommands";
import IMatchPlayerQueries from "../../Domain/repositories/matchPlayer/IMatchPlayerQueries";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import IMatchPlayerService from "../../Domain/services/matchPlayers/IMatchPlayerService";

export default class MatchPlayerService implements IMatchPlayerService{
    constructor(
        private readonly commands: IMatchPlayerCommands,
        private readonly queries: IMatchPlayerQueries,
        private readonly logger: ILoggerService
    ){}

    async addMatchPlayer(dto: CreateMatchPlayerDto): Promise<MatchPlayer> {
        let matchPlayer = new MatchPlayer(dto.matchId, dto.playerId, dto.teamId, dto.performanceNotes);
        let result = await this.commands.create(matchPlayer);
        if(result.matchId === 0){
            this.logger.info("MatchPlayerService", "Error while adding match player");
            return new MatchPlayer();
        }       

        return result;
    }

    async updatePerfomanceNotes(dto: UpdateMatchPlayerDto): Promise<MatchPlayer> {
        let matchPlayer = await this.queries.findById(dto.matchId, dto.playerId);
        if(matchPlayer.matchId === 0){
            this.logger.info("MatchPlayerService", "Match player not found");
            return new MatchPlayer();
        }

        matchPlayer.performanceNotes = dto.performanceNotes;
        let result = await this.commands.update(matchPlayer);

        if(result === false){
            this.logger.info("MatchPlayerService", "Error while updating performance notes");
            return new MatchPlayer();
        }

        return matchPlayer
    }

    async removePlayerFromMatch(matchId: number, playerId: number): Promise<boolean> {
        return await this.commands.delete(matchId, playerId);
    }

}