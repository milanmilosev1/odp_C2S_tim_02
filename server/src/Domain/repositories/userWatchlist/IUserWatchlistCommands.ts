import UserWatchlist from "../../models/UserWatchlist";

export default interface IUserWatchlistCommands {
    create(userWatchlist: UserWatchlist): Promise<UserWatchlist>;
    delete(userId: number, tournamentId: number): Promise<boolean>;
    update(userWatchlist: UserWatchlist): Promise<boolean>;
}