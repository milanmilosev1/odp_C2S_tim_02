import type { TournamentFormat, TournamentStatus } from "../../types/landing/types";

export type CreateTournamentDto = {
    name: string
    gameId: number
    format: TournamentFormat
    maxTeams: number
    minTeamSize: number
    prizePool: number
    registrationDeadline: string
    startDate: string
    status: TournamentStatus
}