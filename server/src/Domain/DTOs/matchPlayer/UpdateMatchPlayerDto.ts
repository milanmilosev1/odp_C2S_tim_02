export default class UpdateMatchPlayerDto{
    constructor(
        public matchId: number = 0,
        public playerId: number = 0,
        public performanceNotes: string | null
    ){}
}