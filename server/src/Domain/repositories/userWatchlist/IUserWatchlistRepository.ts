import UserWatchlist from "../../models/UserWatchlist";

export default interface IUserWatchlistRepository {
    findByUserId(userId: number): Promise<UserWatchlist[]>;
    findByUserIdAndTournamentId(userId: number, tournamentId: number): Promise<UserWatchlist>;
    findAll(): Promise<UserWatchlist[]>;

    create(userWatchlist: UserWatchlist): Promise<UserWatchlist>;
    delete(userId: number, tournamentId: number): Promise<boolean>;
    update(userWatchlist: UserWatchlist): Promise<boolean>;
}