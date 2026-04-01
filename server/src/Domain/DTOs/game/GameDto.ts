import { GameGenres } from "../../enums/GameGenres";

export default class GameDto {
    public constructor(
        public name: string = '',
        public logo: string = '',
        public genre: GameGenres = GameGenres.ACTION,
        public maxTeamSize: number = 5
    ) { }
}