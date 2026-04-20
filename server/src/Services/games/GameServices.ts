import GameDto from "../../Domain/DTOs/game/GameDto";
import Game from "../../Domain/models/Game";
import IAuditLogCommands from "../../Domain/repositories/auditLog/IAuditLogCommands";
import IGameCommands from "../../Domain/repositories/game/IGameCommands";
import IGameQueries from "../../Domain/repositories/game/IGameQueries";
import IGameServices from "../../Domain/services/games/IGameServices";

export default class GameServices implements IGameServices{
    public constructor(
        private readonly gameCommands: IGameCommands,
        private readonly gameQueries: IGameQueries,
        private readonly auditLog: IAuditLogCommands
    ){}

    async getAll(): Promise<Game[]> {
        return await this.gameQueries.findAll();
    }

    async getById(id: number): Promise<GameDto> {
        return await this.gameQueries.findById(id);
    }

    async add(dto: GameDto): Promise<Game> {
        return await this.gameCommands.create(dto);
    }

    async update(id: number, newGame: GameDto): Promise<boolean> {
        return await this.gameCommands.update(id, newGame);
    }

    async delete(id: number): Promise<boolean> {
        return await this.gameCommands.delete(id);
    }

}