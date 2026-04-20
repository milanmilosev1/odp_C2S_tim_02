import GameDto from "../../DTOs/game/GameDto";
import Game from "../../models/Game";

export default interface IGameQueries {
    findById(id: number): Promise<GameDto>;
    findByName(name: string): Promise<Game>;
    findAll(): Promise<Game[]>;
}