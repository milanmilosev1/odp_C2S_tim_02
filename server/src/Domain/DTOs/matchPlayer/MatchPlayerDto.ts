export default class MatchPlayerDto{
    public constructor(
        public teamId: number = 0,
        public performanceNotes: string | null = null
    ) {}
}