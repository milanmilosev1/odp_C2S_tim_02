import { MatchStatus } from "../enums/MatchStatus";

export default class Match {
    constructor(
        public id: number = 0,
        public tournamentId: number = 0,
        public team1Id: number = 0,
        public team2Id: number = 0,
        public winnerId: number | null = null,
        public score: string | null = null,
        public round: number = 1,
        public status: MatchStatus = MatchStatus.SCHEDULED,
        public scheduledAt: Date | null = null,
        public playedAt: Date | null = null,
        public createdAt: Date = new Date()
    ) { }
}