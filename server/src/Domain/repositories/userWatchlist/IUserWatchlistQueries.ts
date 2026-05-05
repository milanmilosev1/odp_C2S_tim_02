import UserWatchlist from "../../models/UserWatchlist";

export default interface IUserWatchlistQueries {
    findByUserId(userId: number): Promise<UserWatchlist[]>;
    findByUserIdAndTournamentId(userId: number, tournamentId: number): Promise<UserWatchlist>;
    findAll(): Promise<UserWatchlist[]>;
}