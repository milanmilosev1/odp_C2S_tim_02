import "dotenv/config";
import express from "express";
import cors from "cors";

import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { DbManager } from "./Database/connection/DbConnectionPool";

import { UserRepository }   from "./Database/repositories/users/UserRepository";

import { AuthService }   from "./Services/auth/AuthService";
import { UserService }   from "./Services/users/UserService";

import { AuthController }   from "./WebAPI/controllers/AuthController";
import { UserController }   from "./WebAPI/controllers/UserController";
import GameCommands from "./Database/repositories/games/GameCommands";
import GameQueries from "./Database/repositories/games/GameQueries";
import GameServices from "./Services/games/GameServices";
import AuditLogCommands from "./Database/repositories/auditLogs/AuditLogCommands";
import GameController from "./WebAPI/controllers/GameController";

export const logger = new ConsoleLoggerService();
export const db     = new DbManager(logger);

// Repositories
const userRepo   = new UserRepository(db, logger);
const gameCommands = new GameCommands(db, logger);
const gameQueries  = new GameQueries(db, logger);
const auditLogCommands = new AuditLogCommands(db, logger);

// Services
const authService   = new AuthService(userRepo);
const userService   = new UserService(userRepo);
const gameService   = new GameServices(gameCommands, gameQueries, auditLogCommands);

// Express
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
app.use(express.json());

app.use("/api/v1", new AuthController(authService).getRouter());
app.use("/api/v1", new UserController(userService).getRouter());
app.use("/api/v1/games", new GameController(gameService).getRouter());

export default app;
