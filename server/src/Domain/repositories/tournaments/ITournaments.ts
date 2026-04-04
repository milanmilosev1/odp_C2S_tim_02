import TournamentDto from "../../DTOs/tournament/TournamentDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { Tournament } from "../../models/Tournament";

export default interface ITournaments {
    findById(id: number): Promise<Tournament>;
    findByName(name: string): Promise<Tournament>;
    findAll(): Promise<Tournament[]>;
    create(tournament: TournamentDto): Promise<Tournament>;
    update(tournament: Tournament): Promise<boolean>;
    delete(id: number): Promise<boolean>;
    findByStatus(status: TournamentStatus): Promise<Tournament[]>;
    findByGameId(gameId: number): Promise<Tournament[]>;
}