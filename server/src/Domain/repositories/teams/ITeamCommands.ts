import Team from "../../models/Team";

export default interface ITeamCommands{
    create(dto: Team): Promise<Team>;
    update(game: Team): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}

