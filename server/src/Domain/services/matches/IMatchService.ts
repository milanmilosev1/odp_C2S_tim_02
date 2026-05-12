import Match from "../../models/Match";
import MatchPlayer from "../../models/MatchPlayer";

<<<<<<< HEAD
export interface MatchDetails {
    match: Match;
    players: MatchPlayer[];
}

export default interface IMatchService {
    getByTournamentId(tournamentId: number): Promise<Match[]>;

    getById(id: number): Promise<MatchDetails>;

    updateResult(matchId: number, result: { homeScore: number; awayScore: number }): Promise<boolean>;

    addPlayers(matchId: number, players: MatchPlayer[]): Promise<boolean>;

    updatePlayerPerformance(matchId: number, userId: number, notes: string): Promise<boolean>;

    removePlayer(matchId: number, userId: number): Promise<boolean>;
=======
export interface IMatchService{
    getAll() : Promise<Match[]>;
    getById(id : number) : Promise<Match>;
    updateResult(matchId : number , result : {homeScore : number, awayScore : number}) : Promise<boolean>;
    addPlayer(matchId : number, userId : number) : Promise<boolean>;
    updatePlayerPerformance(matchId : number, userId : number, notes : string) : Promise<boolean>;
    removePlayer(matchId : number, userId : number) : Promise<boolean>;
>>>>>>> origin/main
}