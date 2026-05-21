import TournamentDto from "../../DTOs/tournament/TournamentDto";
import { Tournament } from "../../models/Tournament";

export default interface ITournamentsCommands {
    create(tournament: Tournament): Promise<Tournament>;
    update(tournament: Tournament): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}