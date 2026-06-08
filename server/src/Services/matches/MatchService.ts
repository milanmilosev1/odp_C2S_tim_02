import IMatchService from "../../Domain/services/matches/IMatchService";
import IMatchQueries from "../../Domain/repositories/match/IMatchQueries";
import IMatchCommands from "../../Domain/repositories/match/IMatchCommands";
import IMatchPlayerCommands from "../../Domain/repositories/matchPlayer/IMatchPlayerCommands";
import IAuditLogQueries from "../../Domain/repositories/auditLog/IAuditLogQueries";
import ITeamMemberQueries from "../../Domain/repositories/teamMember/ITeamMemberQueries";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import Match from "../../Domain/models/Match";
import MatchPlayer from "../../Domain/models/MatchPlayer";

export default class MatchService implements IMatchService {
    public constructor(
        private readonly matchQueries: IMatchQueries,
        private readonly matchCommands: IMatchCommands,
        private readonly auditLogQueries: IAuditLogQueries,
        private readonly matchPlayerCommands: IMatchPlayerCommands,
        private readonly teamMemberQueries: ITeamMemberQueries,
        private readonly logger: ILoggerService
    ) {}

    async createFromTournament(
        tournamentId: number,
        team1Id: number,
        team2Id: number,
        round: number,
        status: MatchStatus
    ): Promise<Match> {
        if (
            tournamentId <= 0 ||
            team1Id <= 0 ||
            team2Id <= 0 ||
            round <= 0
        ) {
            return new Match();
        }

        if (team1Id === team2Id) {
            return new Match();
        }

        const match = await this.matchCommands.createFromTournament(
            tournamentId,
            team1Id,
            team2Id,
            round,
            status
        );

        if (match.id > 0) {
            await this.populateMatchPlayersFromRegistrationRoster(match);
        }

        return match;
    }

    async updateResult(
        matchId: number,
        winnerId: number,
        score: string
    ): Promise<boolean> {
        if (matchId <= 0 || winnerId <= 0) {
            return false;
        }

        if (!this.isValidScore(score)) {
            this.logger.info("MatchService", "Invalid match score format");
            return false;
        }

        const match = await this.matchQueries.findById(matchId);

        if (match.id === 0) {
            this.logger.info("MatchService", "Match not found");
            return false;
        }

        if (match.status === MatchStatus.COMPLETED) {
            this.logger.info("MatchService", "Match already completed");
            return false;
        }

        if (winnerId !== match.team1Id && winnerId !== match.team2Id) {
            this.logger.info("MatchService", "Winner is not part of this match");
            return false;
        }

        match.winnerId = winnerId;
        match.score = score;
        match.status = MatchStatus.COMPLETED;
        match.playedAt = new Date();

        const matchUpdated = await this.matchCommands.update(match);

        if (!matchUpdated) {
            this.logger.info("MatchService", "Failed to update match result");
            return false;
        }

        const nextRoundMatches = await this.matchQueries.findByTournamentAndRound(match.tournamentId, match.round + 1);
        
        if (nextRoundMatches.length > 0) {
            const nextMatch = nextRoundMatches.find(m => !m.team1Id || !m.team2Id);
            
            if (nextMatch) {
                if (!nextMatch.team1Id || nextMatch.team1Id === 0) {
                    nextMatch.team1Id = winnerId;
                } else if (!nextMatch.team2Id || nextMatch.team2Id === 0) {
                    nextMatch.team2Id = winnerId;
                }
                
                await this.matchCommands.update(nextMatch);
            }
        }

        return true;
    }

    async getMatchesByTournamentId(tournamentId: number): Promise<Match[]> {
        if (tournamentId <= 0) {
            return [];
        }

        const matches = await this.matchQueries.findByTournamentId(tournamentId);

        if (matches.length === 0) {
            this.logger.info(
                "MatchService",
                "No matches linked to this tournament"
            );
        }

        return matches;
    }
    
    async updateSchedule(matchId: number, scheduledAt: Date): Promise<boolean> {
        if (matchId <= 0) return false;
 
        const match = await this.matchQueries.findById(matchId);
        if (match.id === 0) return false;
 
        match.scheduledAt = scheduledAt;
        return await this.matchCommands.update(match);
    }
 

    async getById(id: number): Promise<Match> {
        if (id <= 0) {
            return new Match();
        }

        const match = await this.matchQueries.findById(id);

        if (match.id === 0) {
            this.logger.info("MatchService", "Match not found");
        }

        return match;
    }

    private isValidScore(score: string): boolean {
        if (!score) {
            return false;
        }

        const regex = /^\d+:\d+$/;

        if (!regex.test(score)) {
            return false;
        }

        const [left, right] = score.split(":").map(Number);

        if (left < 0 || right < 0) {
            return false;
        }

        if (left === right) {
            return false;
        }

        return true;
    }

    async getLiveMatchesForUser(userId: number): Promise<Match[]> {
        if (userId <= 0) {
            return [];
        }

        const memberships = await this.teamMemberQueries.findByUserId(userId);
        const teamIds = [...new Set(memberships.map((member) => member.teamId))];
        const matchesById = new Map<number, Match>();

        for (const teamId of teamIds) {
            const matches = await this.matchQueries.findByTeamId(teamId);

            for (const match of matches) {
                if (match.status === MatchStatus.ONGOING) {
                    matchesById.set(match.id, match);
                }
            }
        }

        return [...matchesById.values()].sort((left, right) => left.id - right.id);
    }

    private async populateMatchPlayersFromRegistrationRoster(match: Match): Promise<void> {
        await this.populateTeamMatchPlayers(match, match.team1Id);
        await this.populateTeamMatchPlayers(match, match.team2Id);
    }

    private async populateTeamMatchPlayers(match: Match, teamId: number): Promise<void> {
        const roster = await this.auditLogQueries.findLatestTournamentRegistrationRoster(
            match.tournamentId,
            teamId
        );

        if (!roster) {
            return;
        }

        for (const playerId of roster.playerIds) {
            await this.matchPlayerCommands.create(
                new MatchPlayer(match.id, playerId, teamId, "")
            );
        }
    }
}
