import TournamentDto from "../../DTOs/tournament/TournamentDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { Tournament } from "../../models/Tournament";

export default interface ITournamentsQueries {
    findById(id: number): Promise<Tournament>;
    findByName(name: string): Promise<Tournament>;
    findAll(): Promise<Tournament[]>;
    findByStatus(status: TournamentStatus): Promise<Tournament[]>;
    findByGameId(gameId: number): Promise<Tournament[]>;
}