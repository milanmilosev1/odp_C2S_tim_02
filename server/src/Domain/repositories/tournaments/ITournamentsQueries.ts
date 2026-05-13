import { TournamentStatus } from "../../enums/TournamentStatus";
import { Tournament } from "../../models/Tournament";
import { TournamentFormat } from "../../enums/TournamentFormat";
export default interface ITournamentsQueries {
    findById(id: number): Promise<Tournament>;
    findByName(name: string): Promise<Tournament>;
    findAll(): Promise<Tournament[]>;
    findByStatus(status: TournamentStatus): Promise<Tournament[]>;
    findByGameId(gameId: number): Promise<Tournament[]>;
    findByFormat(format: TournamentFormat): Promise<Tournament[]>;
}