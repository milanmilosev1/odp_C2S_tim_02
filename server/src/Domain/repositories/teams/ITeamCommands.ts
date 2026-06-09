import Team from "../../models/Team";

export type DeleteTeamCommandResult = {
    success: boolean;
    reason?: "not_found" | "not_captain" | "ongoing_tournament" | "delete_failed";
};

export default interface ITeamCommands{
    create(dto: Team): Promise<Team>;
    update(game: Team): Promise<boolean>;
    delete(id: number, captainId: number): Promise<DeleteTeamCommandResult>;
}
