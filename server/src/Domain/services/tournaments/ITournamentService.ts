import TournamentDto from "../../DTOs/tournament/TournamentDto";
import {Tournament} from "../../models/Tournament";

export interface ITournamentService{
    
    getAll() : Promise<Tournament[]>;
    getById(id : number) : Promise<Tournament>;
    add(dto : TournamentDto) : Promise<Tournament>;
    update(id : number,newTournament : Tournament) : Promise<boolean>;
    delete(id : number) : Promise<boolean>;
    register(teamId : number,tournamentId : number) : Promise<boolean>;
    deregister(teamId : number,tournamentId : number) : Promise<boolean>;
    confirmRegistration(teamId : number, tournamentId : number, accepted : boolean) : Promise<boolean>;
    generateBracket(tournamentId: number): Promise<boolean>;
    addToWatchlist(tournamentId: number): Promise<boolean>;
    removeFromWatchlist(tournamentId: number): Promise<boolean>;

}