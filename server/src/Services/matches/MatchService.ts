import { ResultSetHeader, RowDataPacket } from "mysql2";
import Match from "../../Domain/models/Match";
import MatchPlayer from "../../Domain/models/MatchPlayer";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import IMatchService, { MatchDetails } from "../../Domain/services/matches/IMatchService";
import IMatchQueries from "../../Domain/repositories/match/IMatchQueries";
import IMatchCommands from "../../Domain/repositories/match/IMatchCommands";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../Database/connection/DbConnectionPool";

export default class MatchService implements IMatchService {
<<<<<<< HEAD
    public constructor(
        private readonly matchQueries: IMatchQueries,
        private readonly matchCommands: IMatchCommands,
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    async getByTournamentId(tournamentId: number): Promise<Match[]> {
        if (!this.isValidId(tournamentId)) {
            return [];
        }

        return await this.matchQueries.findByTournamentId(tournamentId);
    }

    async getById(id: number): Promise<MatchDetails> {
        if (!this.isValidId(id)) {
            return {
                match: new Match(),
                players: []
            };
        }

        const match = await this.matchQueries.findById(id);

        if (!this.exists(match)) {
            return {
                match: new Match(),
                players: []
            };
        }

        const players = await this.findPlayersByMatchId(id);

        return {
            match,
            players
        };
    }

    async updateResult(matchId: number, result: { homeScore: number; awayScore: number }): Promise<boolean> {
        if (!this.isValidId(matchId) || !this.isValidResult(result)) {
            return false;
        }

        const match = await this.matchQueries.findById(matchId);

        if (!this.exists(match)) {
            return false;
        }

        if (match.status === MatchStatus.COMPLETED) {
            return false;
        }

        const winnerId = this.resolveWinnerId(match, result);

        if (!winnerId) {
            return false;
        }

        const score = this.formatScore(result);

        return await this.matchCommands.complete(matchId, winnerId, score, new Date());
    }

    async addPlayers(matchId: number, players: MatchPlayer[]): Promise<boolean> {
        if (!this.isValidId(matchId) || !this.isValidPlayers(players)) {
            return false;
        }

        const match = await this.matchQueries.findById(matchId);

        if (!this.exists(match)) {
            return false;
        }

        if (match.status === MatchStatus.COMPLETED) {
            return false;
        }

        for (const player of players) {
            if (!this.isPlayerTeamInMatch(player.teamId, match)) {
                return false;
            }
        }

        for (const player of players) {
            const added = await this.addPlayerToMatch(matchId, player.userId, player.teamId);

            if (!added) {
                this.logger.error(
                    "MatchService",
                    "addPlayers failed",
                    `Player ${player.userId} was not added to match ${matchId}`
                );

                return false;
            }
        }

        return true;
    }

    async updatePlayerPerformance(matchId: number, userId: number, notes: string): Promise<boolean> {
        if (!this.isValidId(matchId) || !this.isValidId(userId) || !this.isValidPerformanceNotes(notes)) {
            return false;
        }

        const match = await this.matchQueries.findById(matchId);

        if (!this.exists(match)) {
            return false;
        }

        return await this.updateMatchPlayerPerformance(matchId, userId, notes.trim());
    }

    async removePlayer(matchId: number, userId: number): Promise<boolean> {
        if (!this.isValidId(matchId) || !this.isValidId(userId)) {
            return false;
        }

        const match = await this.matchQueries.findById(matchId);

        if (!this.exists(match)) {
            return false;
        }

        if (match.status === MatchStatus.COMPLETED) {
            return false;
        }

        return await this.removePlayerFromMatch(matchId, userId);
    }

    // Helper funkcije su namerno na dnu servisa

    private exists(match: Match): boolean {
        return match.id > 0;
    }

    private isValidId(id: number): boolean {
        return Number.isInteger(id) && id > 0;
    }

    private isValidResult(result: { homeScore: number; awayScore: number }): boolean {
        if (!result) {
            return false;
        }

        return (
            Number.isInteger(result.homeScore) &&
            Number.isInteger(result.awayScore) &&
            result.homeScore >= 0 &&
            result.awayScore >= 0 &&
            result.homeScore !== result.awayScore
        );
    }

    private resolveWinnerId(match: Match, result: { homeScore: number; awayScore: number }): number | null {
        if (result.homeScore > result.awayScore) {
            return match.team1Id;
        }

        if (result.awayScore > result.homeScore) {
            return match.team2Id;
        }

        return null;
    }

    private formatScore(result: { homeScore: number; awayScore: number }): string {
        return `${result.homeScore}:${result.awayScore}`;
    }

    private isValidPlayers(players: MatchPlayer[]): boolean {
        if (!players || players.length === 0) {
            return false;
        }

        return players.every((player) => this.isValidId(player.userId) && this.isValidId(player.teamId));
    }

    private isPlayerTeamInMatch(teamId: number, match: Match): boolean {
        return teamId === match.team1Id || teamId === match.team2Id;
    }

    private isValidPerformanceNotes(notes: string): boolean {
        if (notes === null || notes === undefined) {
            return false;
        }

        return notes.trim().length <= 1000;
    }

    private mapPlayer(row: RowDataPacket): MatchPlayer {
        return new MatchPlayer(
            row.matchId,
            row.userId,
            row.teamId,
            row.performanceNotes
        );
    }

    private async findPlayersByMatchId(matchId: number): Promise<MatchPlayer[]> {
        const res = await this.db.getReadConnection();

        if (!res) {
            return [];
        }

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT matchId, userId, teamId, performanceNotes
                 FROM matchPlayers
                 WHERE matchId = ?`,
                [matchId]
            );

            return rows.map((row: RowDataPacket) => this.mapPlayer(row));
        } catch (err) {
            this.logger.error("MatchService", "findPlayersByMatchId failed", err);
            return [];
        } finally {
            res.conn.release();
        }
    }

    private async addPlayerToMatch(matchId: number, userId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `INSERT INTO matchPlayers (matchId, userId, teamId)
                 VALUES (?, ?, ?)`,
                [matchId, userId, teamId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("MatchService", "addPlayerToMatch failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async updateMatchPlayerPerformance(matchId: number, userId: number, notes: string): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `UPDATE matchPlayers
                 SET performanceNotes = ?
                 WHERE matchId = ? AND userId = ?`,
                [notes, matchId, userId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("MatchService", "updateMatchPlayerPerformance failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }

    private async removePlayerFromMatch(matchId: number, userId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();

        if (!res) {
            return false;
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(
                `DELETE FROM matchPlayers
                 WHERE matchId = ? AND userId = ?`,
                [matchId, userId]
            );

            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("MatchService", "removePlayerFromMatch failed", err);
            return false;
        } finally {
            res.conn.release();
        }
    }
=======
     public constructor(
         private readonly matchCommands: IMatchCommands,
         private readonly matchQueries: IMatchQueries
     ) {}

     async getAll(): Promise<Match[]> {
         return await this.matchQueries.findAll();
     }

     async getById(id: number): Promise<Match> {
         return await this.matchQueries.findById(id);
     }

     async updateResult(matchId: number,result: { homeScore: number; awayScore: number }): Promise<boolean> {
         //return await this.matchCommands.updateResult(matchId, result);
         return false;
     }

     async addPlayer(matchId: number, userId: number): Promise<boolean> {
        // return await this.matchCommands.addPlayer(matchId, userId);
        return false;
     }

     async updatePlayerPerformance(matchId: number,userId: number,notes: string): Promise<boolean> {
         //return await this.matchCommands.updatePlayerPerformance(matchId,userId,notes);
         return false;
        }



     async removePlayer(matchId: number, userId: number): Promise<boolean> {
         //return await this.matchCommands.removePlayer(matchId, userId);
         return false;   //fix this
        }
>>>>>>> origin/main
}