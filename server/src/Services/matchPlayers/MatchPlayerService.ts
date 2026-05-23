import CreateMatchPlayerDto from "../../Domain/DTOs/matchPlayer/CreateMatchPlayerDto";
import UpdateMatchPlayerDto from "../../Domain/DTOs/matchPlayer/UpdateMatchPlayerDto";
import MatchPlayer from "../../Domain/models/MatchPlayer";

import IMatchPlayerCommands from "../../Domain/repositories/matchPlayer/IMatchPlayerCommands";
import IMatchPlayerQueries from "../../Domain/repositories/matchPlayer/IMatchPlayerQueries";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";

import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import IMatchPlayerService from "../../Domain/services/matchPlayers/IMatchPlayerService";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";

export default class MatchPlayerService implements IMatchPlayerService {
    constructor(
        private readonly commands: IMatchPlayerCommands,
        private readonly queries: IMatchPlayerQueries,
        private readonly teamMemberQueries: ITeamMemberQueries,
        private readonly logger: ILoggerService
    ) {}

    async getPlayersByMatchId(matchId: number): Promise<MatchPlayer[]> {
        if (!matchId || matchId <= 0) {
            return [];
        }
        return await this.queries.findByMatchId(matchId);
    }

    async addMatchPlayer(
        dto: CreateMatchPlayerDto,
        captainId: number
    ): Promise<MatchPlayer> {
        if (
            dto.matchId <= 0 ||
            dto.playerId <= 0 ||
            dto.teamId <= 0 ||
            captainId <= 0
        ) {
            return new MatchPlayer();
        }

        const captain = await this.teamMemberQueries.findById([
            dto.teamId,
            captainId
        ]);

        if (captain.userId === 0) {
            return new MatchPlayer();
        }

        if (captain.role !== TeamMemberRole.CAPTAIN) {
            return new MatchPlayer();
        }

        const player = await this.teamMemberQueries.findById([
            dto.teamId,
            dto.playerId
        ]);

        if (player.userId === 0) {
            return new MatchPlayer();
        }

        const existingMatchPlayer = await this.queries.findById(
            dto.matchId,
            dto.playerId
        );

        if (existingMatchPlayer.matchId !== 0) {
            return new MatchPlayer();
        }

        const matchPlayer = new MatchPlayer(
            dto.matchId,
            dto.playerId,
            dto.teamId,
            dto.performanceNotes
        );

        const result = await this.commands.create(matchPlayer);

        if (result.matchId === 0) {
            this.logger.info(
                "MatchPlayerService",
                "Error while adding match player"
            );
            return new MatchPlayer();
        }

        return result;
    }

    async updatePerformanceNotes(
        dto: UpdateMatchPlayerDto,
        captainId: number
    ): Promise<MatchPlayer> {
        if (dto.matchId <= 0 || dto.playerId <= 0 || captainId <= 0) {
            return new MatchPlayer();
        }

        const matchPlayer = await this.queries.findById(
            dto.matchId,
            dto.playerId
        );

        if (matchPlayer.matchId === 0) {
            this.logger.info("MatchPlayerService", "Match player not found");
            return new MatchPlayer();
        }

        const captain = await this.teamMemberQueries.findById([
            matchPlayer.teamId,
            captainId
        ]);

        if (captain.userId === 0) {
            return new MatchPlayer();
        }

        if (captain.role !== TeamMemberRole.CAPTAIN) {
            return new MatchPlayer();
        }

        matchPlayer.performanceNotes = dto.performanceNotes;

        const updated = await this.commands.update(matchPlayer);

        if (!updated) {
            this.logger.info(
                "MatchPlayerService",
                "Error while updating performance notes"
            );
            return new MatchPlayer();
        }

        return matchPlayer;
    }

    async removePlayerFromMatch(
        matchId: number,
        playerId: number,
        captainId: number
    ): Promise<boolean> {
        if (matchId <= 0 || playerId <= 0 || captainId <= 0) {
            return false;
        }

        const matchPlayer = await this.queries.findById(matchId, playerId);

        if (matchPlayer.matchId === 0) {
            return false;
        }

        const captain = await this.teamMemberQueries.findById([
            matchPlayer.teamId,
            captainId
        ]);

        if (captain.userId === 0) {
            return false;
        }

        if (captain.role !== TeamMemberRole.CAPTAIN) {
            return false;
        }

        return await this.commands.delete(matchId, playerId);
    }
}