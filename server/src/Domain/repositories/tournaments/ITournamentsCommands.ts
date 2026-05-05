import TournamentDto from "../../DTOs/tournament/TournamentDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { Tournament } from "../../models/Tournament";

export default interface ITournamentsCommands {
    create(tournament: TournamentDto): Promise<Tournament>;
    update(tournament: Tournament): Promise<boolean>;
    delete(id: number): Promise<boolean>;
   
}