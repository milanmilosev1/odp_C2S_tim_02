import TeamMemberDto from "../../DTOs/teamMember/TeamMemberDto";
import TeamMember from "../../models/TeamMember";

export default interface ITeamMemberCommands{
    create(dto: TeamMemberDto): Promise<TeamMember>;
    update(teamMember: TeamMember): Promise<boolean>;
    delete(id: number[]): Promise<boolean>;
    changeUserToCaptain(id: number[]): Promise<boolean>;
    changeCaptainToMember(id: number[]) : Promise<boolean>;

    transferCaptain(teamId: number,oldCaptainId: number,newCaptainId: number): Promise<boolean>;
}