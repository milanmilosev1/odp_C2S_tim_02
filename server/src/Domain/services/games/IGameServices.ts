import GameDto from "../../DTOs/game/GameDto";
import Game from "../../models/Game";

export default interface IGameServices {
    getAll() : Promise<Game[]>;
    getById(id: number): Promise<GameDto>;
    add(dto: GameDto): Promise<Game>;
    update(id: number, newGame: GameDto): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}