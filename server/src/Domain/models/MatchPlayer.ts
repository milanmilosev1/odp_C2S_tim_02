export default class MatchPlayer {
    public constructor(
        public matchId: number = 0,
        public userId: number = 0,
        public teamId: number = 0,
        public performanceNotes: string | null = null
    ) {}
}