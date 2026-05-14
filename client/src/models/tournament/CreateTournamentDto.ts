export type CreateTournamentDto = {
    name: string
    gameId: number
    format: string
    maxTeams: number
    minTeamSize: number
    prizePool: number
    registrationDeadline: string
    startDate: string
    status: string
}