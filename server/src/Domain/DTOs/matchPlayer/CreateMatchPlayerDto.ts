export default class CreateMatchPlayerDto{
    constructor(
        public matchId: number = 0,
        public playerId: number = 0,
        public teamId: number = 0,
        public performanceNotes: string | null
    ){}
}