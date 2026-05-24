import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import { ConsoleLoggerService } from "../Services/logger/ConsoleLoggerService";
import { ApiNode } from "../Domain/models/ApiNode";
import { LbStrategy } from "../Domain/enums/LbStrategy";
import { LoadBalancer } from "../Services/loadBalancer/LoadBalancer";
import { LB_API_PORTS, LB_DEFAULT_STRATEGY } from "../Domain/constants/Constants";
import { authenticate } from "../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../Domain/enums/UserRole";

const logger = new ConsoleLoggerService();

function parseStrategy(): LbStrategy {
  const raw = process.env.LB_STRATEGY ?? LB_DEFAULT_STRATEGY;
  const validStrategies = Object.values(LbStrategy) as string[];

  if (validStrategies.includes(raw)) {
    return raw as LbStrategy;
  }

  logger.warn(
    "LB",
    `Invalid LB_STRATEGY='${raw}'. Falling back to ${LbStrategy.ROUND_ROBIN}`,
  );

  return LbStrategy.ROUND_ROBIN;
}

function buildApiNodes(): ApiNode[] {
  const hosts = process.env.LB_API_HOSTS;

  if (hosts) {
    return hosts.split(",").map((entry, index) => {
      const [host, portRaw, weightRaw] = entry.trim().split(":");

      const port = Number.parseInt(portRaw ?? "3001", 10);
      const weight = Number.parseInt(
        weightRaw ?? process.env[`LB_WEIGHT_${index + 1}`] ?? "1",
        10,
      );

      return new ApiNode(
        `api${index + 1}`,
        host,
        port,
        Number.isFinite(weight) ? weight : 1,
      );
    });
  }

  const host = process.env.LB_API_HOST ?? "localhost";

  return LB_API_PORTS.map((port, index) => {
    const weight = Number.parseInt(process.env[`LB_WEIGHT_${index + 1}`] ?? "1", 10);

    return new ApiNode(
      `api${index + 1}`,
      host,
      port,
      Number.isFinite(weight) ? weight : 1,
    );
  });
}

function getClientIp(req: Request): string {
  const forwardedFor = req.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string" && forwardedFor.length > 0) {
    return forwardedFor.split(",")[0].trim();
  }

  return req.socket.remoteAddress ?? "0.0.0.0";
}

async function start(): Promise<void> {
  const app = express();
  const port = Number.parseInt(process.env.LB_PORT ?? "4000", 10);

  const lb = new LoadBalancer(
    buildApiNodes(),
    parseStrategy(),
    logger,
  );

  app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
  app.use(express.json({ limit: "20mb" }));

  lb.init();

  /**
   * Po specifikaciji: load balancer izlaže stanje API čvorova.
   * Ovo ide kroz load balancer, ne kroz običan API server.
   */
  app.get(
    "/api/health/api",
    authenticate,
    authorize(UserRole.ADMIN),
    (_req: Request, res: Response) => {
      res.status(200).json({
        success: true,
        strategy: lb.getStrategy(),
        data: lb.getNodes(),
      });
    },
  );

  /**
   * Svi ostali zahtevi idu kroz load balancer ka API serverima.
   * Ovo nije kontroler. Ovo je catch-all proxy ruta load balancer procesa.
   */
  app.all("/{*path}", async (req: Request, res: Response) => {
    const result = await lb.forward(
      req.method,
      req.originalUrl,
      req.headers as Record<string, string | string[] | undefined>,
      req.body,
      getClientIp(req),
    );

    res.status(result.statusCode).json(result.body);
  });

  app.listen(port, () => {
    logger.info("LB", `Running at http://localhost:${port}`);
    logger.info("LB", `Strategy: ${lb.getStrategy()}`);
    logger.info(
      "LB",
      `Nodes: ${lb.getNodes().map((n) => `${n.name}(${n.url})`).join(", ")}`,
    );
  });

  process.on("SIGINT", () => {
    lb.stop();
    process.exit(0);
  });
}

start().catch((err) => logger.error("LB", "Fatal startup error", err));