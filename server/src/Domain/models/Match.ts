import { MatchStatus } from "../enums/MatchStatus";

export default class Match {
    constructor(
        public id: number = 0,
        public tournamentId: number = 0,
        public team1Id: number = 0,
        public team2Id: number = 0,
        public winnerId: number = 0,
        public score: string = '',
        public round: number = 1,
        public status: MatchStatus = MatchStatus.SCHEDULED,
        public scheduledAt: Date = new Date(),
        public playedAt: Date = new Date(),
        public createdAt: Date = new Date()
    ) { }
}