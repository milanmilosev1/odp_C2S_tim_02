import "dotenv/config";
import express from "express";
import cors from "cors";

import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { DbManager }            from "./Database/connection/DbConnectionPool";

// ── Load Balancer ──────────────────────────────────────────────────────────
import { ApiNode }              from "./Domain/models/ApiNode";
import { LbStrategy }           from "./Domain/enums/LbStrategy";
import { LoadBalancer }         from "./Services/loadBalancer/LoadBalancer";
import { LB_DEFAULT_STRATEGY, LB_API_PORTS } from "./Domain/constants/Constants";
import HealthService            from "./Services/health/HealthService";
import HealthController         from "./WebAPI/controllers/HealthController";
import LoadBalancerController   from "./WebAPI/controllers/LoadBalancerController";

// ── Audit ──────────────────────────────────────────────────────────────────
import AuditLogService          from "./Services/audit/AuditService";
import AuditController          from "./WebAPI/controllers/AuditController";
import AuditLogQueries          from "./Database/repositories/auditLogs/AuditLogQueries";
import AuditLogCommands         from "./Database/repositories/auditLogs/AuditLogCommands";

// ── Auth ───────────────────────────────────────────────────────────────────
import { AuthService }          from "./Services/auth/AuthService";
import { AuthController }       from "./WebAPI/controllers/AuthController";
import { UserController }       from "./WebAPI/controllers/UserController";
import { UserQueries }          from "./Database/repositories/users/UserQueries";
import { UserCommands }         from "./Database/repositories/users/UserCommands";
import UserService              from "./Services/users/UserService";

// ── Games ──────────────────────────────────────────────────────────────────
import GameCommands             from "./Database/repositories/games/GameCommands";
import GameQueries              from "./Database/repositories/games/GameQueries";
import GameServices             from "./Services/games/GameServices";
import GameController           from "./WebAPI/controllers/GameController";

// ── Matches ────────────────────────────────────────────────────────────────
import MatchQueries             from "./Database/repositories/matches/MatchQueries";
import MatchCommands            from "./Database/repositories/matches/MatchCommands";
import MatchPlayerQueries       from "./Database/repositories/matchPlayers/MatchPlayerQueries";
import MatchPlayerCommands      from "./Database/repositories/matchPlayers/MatchPlayerCommands";
import MatchService             from "./Services/matches/MatchService";
import MatchPlayerService       from "./Services/matchPlayers/MatchPlayerService";
import MatchController          from "./WebAPI/controllers/MatchController";

// ── Tournaments ────────────────────────────────────────────────────────────
import TournamentsQueries       from "./Database/repositories/tournaments/TournamentsQueries";
import TournamentsCommands      from "./Database/repositories/tournaments/TournamentsCommands";
import TournamentService        from "./Services/tournaments/TournamentService";
import TournamentRegistrationsCommands from "./Database/repositories/tournamentRegistrationsRepository/TournamentRegistrationsCommands";
import TournamentRegistrationsQueries  from "./Database/repositories/tournamentRegistrationsRepository/TournamentRegistrationstQueries";
import UserWatchlistCommands    from "./Database/repositories/userWatchlist/UserWatchlistCommands";
import UserWatchlistQueries     from "./Database/repositories/userWatchlist/UserWatchlistRepository";
import TournamentController     from "./WebAPI/controllers/TournamentController";
import TournamentRegistrationService from "./Services/tournamentRegistration/TournamentRegistrationService";

// ── Teams ──────────────────────────────────────────────────────────────────
import TeamsCommands            from "./Database/repositories/teams/TeamsCommands";
import TeamsQueries             from "./Database/repositories/teams/TeamsQueries";
import TeamService              from "./Services/teams/TeamService";
import TeamController           from "./WebAPI/controllers/TeamController";
import TeamMemberService        from "./Services/teamMember/TeamMemberService";
import TeamMemberQueries        from "./Database/repositories/teamMembers/TeamMemberQueries";
import TeamMemberCommands       from "./Database/repositories/teamMembers/TeamMemberCommands";
import TeamInvitationsCommands  from "./Database/repositories/teamInvitations/TeamInvitationsCommands";
import TeamInvitationQueries    from "./Database/repositories/teamInvitations/TeamInvitationQueries";
import TeamInvitationService    from "./Services/teamInvitation/TeamInvitationService";


export const logger = new ConsoleLoggerService();
export const db     = new DbManager(logger);


function buildApiNodes(): ApiNode[] {
  const hostsEnv = process.env.LB_API_HOSTS;
  if (hostsEnv) {
    return hostsEnv.split(",").map((entry, i) => {
      const [host, portStr] = entry.trim().split(":");
      const port = parseInt(portStr ?? "3001", 10);
      const weight = parseInt(process.env[`LB_WEIGHT_${i + 1}`] ?? "1", 10);
      return new ApiNode(`api${i + 1}`, host, port, weight);
    });
  }
  const selfHost = process.env.HOST ?? "localhost";
  return LB_API_PORTS.map((port, i) => new ApiNode(`api${i + 1}`, selfHost, port, 1));
}

const rawStrategy = (process.env.LB_STRATEGY ?? LB_DEFAULT_STRATEGY) as LbStrategy;
const validStrategies = Object.values(LbStrategy) as string[];
const lbStrategy: LbStrategy = validStrategies.includes(rawStrategy)
  ? rawStrategy
  : LbStrategy.ROUND_ROBIN;

export const lb = new LoadBalancer(buildApiNodes(), lbStrategy, logger);


const userQueries    = new UserQueries(db, logger);
const userCommands   = new UserCommands(db, logger);
const gameCommands   = new GameCommands(db, logger);
const gameQueries    = new GameQueries(db, logger);
const auditLogCommands = new AuditLogCommands(db, logger);

const matchQueries        = new MatchQueries(db, logger);
const matchCommands       = new MatchCommands(db, logger);
const matchPlayerQueries  = new MatchPlayerQueries(db, logger);
const matchPlayerCommands = new MatchPlayerCommands(db, logger);

const tournamentQueries  = new TournamentsQueries(db, logger);
const tournamentCommands = new TournamentsCommands(db, logger);
const tournamentRegistrationCommands = new TournamentRegistrationsCommands(db, logger);
const tournamentRegistrationsQueries = new TournamentRegistrationsQueries(db, logger);

const userWatchListCommands = new UserWatchlistCommands(db, logger);
const userWatchlistQueries  = new UserWatchlistQueries(db, logger);

const teamsCommands          = new TeamsCommands(db, logger);
const teamsQueries           = new TeamsQueries(db, logger);
const teamMemberCommands     = new TeamMemberCommands(db, logger);
const teamMemberQueries      = new TeamMemberQueries(db, logger);
const teamInvitationCommands = new TeamInvitationsCommands(db, logger);
const teamInvitationQueries  = new TeamInvitationQueries(db, logger);


const authService        = new AuthService(userQueries, userCommands);
const userService        = new UserService(userQueries, userCommands, logger);
const gameService        = new GameServices(gameCommands, gameQueries, auditLogCommands);
const matchService       = new MatchService(matchQueries, matchCommands, logger);
const matchPlayerService = new MatchPlayerService(matchPlayerCommands, matchPlayerQueries, teamMemberQueries, logger);
const tournamentService  = new TournamentService(
  tournamentQueries, tournamentCommands, tournamentRegistrationsQueries,
  matchQueries, matchCommands, userWatchlistQueries, userWatchListCommands, logger,
);
const tournamentRegistrationService = new TournamentRegistrationService(
  tournamentQueries, tournamentRegistrationsQueries, tournamentRegistrationCommands, logger,
);
const teamsService          = new TeamService(teamsQueries, teamsCommands, teamMemberCommands);
const teamMemberService     = new TeamMemberService(teamMemberQueries, teamMemberCommands);
const teamInvitationService = new TeamInvitationService(
  teamInvitationCommands, teamInvitationQueries, teamMemberCommands, teamMemberQueries,
);

const healthService = new HealthService(db, lb, logger);
const auditLogQueries = new AuditLogQueries(db, logger);
const auditService = new AuditLogService(auditLogQueries);

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
app.use(express.json({ limit: '20mb' }));
app.use(express.json());

app.use("/api/v1",              new AuthController(authService).getRouter());
app.use("/api/v1",              new UserController(userService).getRouter());
app.use("/api/v1/games",        new GameController(gameService).getRouter());
app.use("/api/v1/matches",      new MatchController(matchService, matchPlayerService).getRouter());
app.use("/api/v1/tournaments",  new TournamentController(tournamentService, tournamentRegistrationService).getRouter());
app.use("/api/v1/teams",        new TeamController(teamsService, teamMemberService, teamInvitationService).getRouter());
app.use("/api/v1/health",       new HealthController(healthService).getRouter());
app.use("/api/v1/audits",       new AuditController(auditService).getRouter());
app.use("/api/v1/lb",           new LoadBalancerController(lb).getRouter());

export default app;
