import IMatchPlayerQueries from "../../../Domain/repositories/matchPlayer/IMatchPlayerQueries";
import { RowDataPacket } from "mysql2";
import MatchPlayer from "../../../Domain/models/MatchPlayer";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export default class MatchPlayerQueries implements IMatchPlayerQueries {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): MatchPlayer {
        return new MatchPlayer(
            r.matchId,
            r.userId,
            r.teamId,
            r.performanceNotes ?? ""
        );
    }

    async findById(matchId: number, userId: number): Promise<MatchPlayer> {
        const res = await this.db.getReadConnection();

        if (!res) return new MatchPlayer();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT matchId, userId, teamId, performanceNotes
                 FROM matchPlayers
                 WHERE matchId = ? AND userId = ?`,
                [matchId, userId]
            );

            return rows.length > 0 ? this.map(rows[0]) : new MatchPlayer();
        }
        catch (err) {
            this.logger.error("MatchPlayerQueries", "findById failed", err instanceof Error ? err : String(err));
            return new MatchPlayer();
        }
        finally {
            res.conn.release();
        }
    }

    async findAll(): Promise<MatchPlayer[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT matchId, userId, teamId, performanceNotes
                 FROM matchPlayers
                 ORDER BY matchId ASC, userId ASC`
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchPlayerQueries", "findAll failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByMatchId(matchId: number): Promise<MatchPlayer[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT matchId, userId, teamId, performanceNotes
                 FROM matchPlayers
                 WHERE matchId = ?
                 ORDER BY userId ASC`,
                [matchId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchPlayerQueries", "findByMatchId failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }

    async findByTeamId(teamId: number): Promise<MatchPlayer[]> {
        const res = await this.db.getReadConnection();

        if (!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(
                `SELECT matchId, userId, teamId, performanceNotes
                 FROM matchPlayers
                 WHERE teamId = ?
                 ORDER BY matchId ASC, userId ASC`,
                [teamId]
            );

            return rows.map((r) => this.map(r));
        }
        catch (err) {
            this.logger.error("MatchPlayerQueries", "findByTeamId failed", err instanceof Error ? err : String(err));
            return [];
        }
        finally {
            res.conn.release();
        }
    }
}