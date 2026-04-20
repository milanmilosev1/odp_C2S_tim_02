import GameDto from "../../DTOs/game/GameDto";
import Game from "../../models/Game";

export default interface IGameCommands {
    create(dto: GameDto): Promise<Game>;
    update(id: number, dto: GameDto): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}