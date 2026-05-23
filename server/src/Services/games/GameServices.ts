import GameDto from "../../Domain/DTOs/game/GameDto";
import Game from "../../Domain/models/Game";
import IAuditLogCommands from "../../Domain/repositories/auditLog/IAuditLogCommands";
import IGameCommands from "../../Domain/repositories/game/IGameCommands";
import IGameQueries from "../../Domain/repositories/game/IGameQueries";
import IGameServices from "../../Domain/services/games/IGameServices";

export default class GameServices implements IGameServices {
    public constructor(
        private readonly gameCommands: IGameCommands,
        private readonly gameQueries: IGameQueries,
        private readonly auditLog: IAuditLogCommands
    ) {}

    async getAll(): Promise<Game[]> {
        return await this.gameQueries.findAll();
    }

    async getById(id: number): Promise<Game> {
        if (id <= 0) {
            return new Game();
        }

        return await this.gameQueries.findById(id);
    }

    async add(dto: GameDto): Promise<Game> {
        if (!this.isValidGameDto(dto)) {
            return new Game();
        }

        const existingGame = await this.gameQueries.findByName(dto.name);

        if (existingGame.id !== 0) {
            return new Game();
        }

        const game = new Game(0,
            dto.name,
            dto.logo,
            dto.genre,
            dto.maxTeamSize,
            new Date(Date.now())
        );

        const createdGame = await this.gameCommands.create(game);

        if (createdGame.id === 0) {
            return new Game();
        }

        return createdGame;
    }

    async update(id: number, newGame: GameDto): Promise<boolean> {
        if (id <= 0) {
            return false;
        }

        if (!this.isValidGameDto(newGame)) {
            return false;
        }

        const existingGame = await this.gameQueries.findById(id);

        if (existingGame.id === 0) {
            return false;
        }

        const gameWithSameName = await this.gameQueries.findByName(newGame.name);

        if (gameWithSameName.id !== 0 && gameWithSameName.id !== id) {
            return false;
        }

        return await this.gameCommands.update(id, newGame);
    }

    async delete(id: number): Promise<boolean> {
        if (id <= 0) {
            return false;
        }

        const existingGame = await this.gameQueries.findById(id);

        if (existingGame.id === 0) {
            return false;
        }

        return await this.gameCommands.delete(id);
    }

    private isValidGameDto(dto: GameDto): boolean {
        if (!dto) {
            return false;
        }

        if (!dto.name || dto.name.trim().length === 0) {
            return false;
        }

        return true;
    }
}