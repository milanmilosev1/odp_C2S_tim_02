import Game from "../../models/Game";

export default interface IGameQueries {
    findById(id: number): Promise<Game>;
    findByName(name: string): Promise<Game>;
    findAll(): Promise<Game[]>;
}