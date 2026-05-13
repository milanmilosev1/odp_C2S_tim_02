export type Match = {
    id: number
    tournamentId: number
    team1Id: number 
    team2Id: number 
    winnerId: number
    score: string
    round: number 
    status: string
    scheduledAt: string
    playedAt: string
    createdAt: string
}

export type MatchPlayer = {
    userId: number
    matchId: number
    performanceNotes: string
    teamId: number
}