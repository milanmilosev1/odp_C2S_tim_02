import GameDto from "../../DTOs/game/GameDto";
import Game from "../../models/Game";

export default interface IGameRepository {
    findById(id: number): Promise<GameDto | null>;
    findByName(name: string): Promise<Game>;
    findAll(): Promise<Game[]>;
    create(dto: GameDto): Promise<Game>;
    update(game: Game): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}