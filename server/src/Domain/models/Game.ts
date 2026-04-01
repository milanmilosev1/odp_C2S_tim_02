import { GameGenres } from "../enums/GameGenres";

export default class Game {
    public constructor(
        public id: number = 0,
        public name: string = '',
        public logo: string = '',
        public genre: GameGenres = GameGenres.ACTION,
        public maxTeamSize: number = 5,
        public createdAt: Date = new Date() 
    ) { }
}