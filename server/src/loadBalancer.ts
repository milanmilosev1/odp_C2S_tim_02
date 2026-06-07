import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";

import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { LoadBalancer } from "./Services/loadBalancer/LoadBalancer";
import { ApiNode } from "./Domain/models/ApiNode";
import { LbStrategy } from "./Domain/enums/LbStrategy";
import {
	LB_API_PORTS,
	LB_DEFAULT_STRATEGY,
} from "./Domain/constants/Constants";

const logger = new ConsoleLoggerService();

const parsedPort = parseInt(process.env.LB_PORT ?? "4000", 10);
const PORT = Number.isFinite(parsedPort) ? parsedPort : 4000;

function parseWeight(raw?: string): number {
	const weight = parseInt(raw ?? "1", 10);
	return Number.isFinite(weight) && weight > 0 ? weight : 1;
}

function parseStrategy(): LbStrategy {
	const raw = (process.env.LB_STRATEGY ?? LB_DEFAULT_STRATEGY).trim();
	const valid = Object.values(LbStrategy) as string[];

	if (valid.includes(raw)) {
		return raw as LbStrategy;
	}

	logger.warn(
		"LB",
		`Unknown LB_STRATEGY='${raw}'. Using '${LbStrategy.ROUND_ROBIN}'.`,
	);

	return LbStrategy.ROUND_ROBIN;
}

function buildApiNodes(): ApiNode[] {
	const raw = (process.env.LB_API_HOSTS ?? "").trim();
	const nodes: ApiNode[] = [];

	if (raw) {
		const entries = raw.split(",").map((entry) => entry.trim()).filter(Boolean);

		for (const [index, entry] of entries.entries()) {
			const sanitized = entry.replace(/^https?:\/\//, "");
			const parts = sanitized.split(":");

			if (parts.length < 2) {
				logger.warn(
					"LB",
					`Invalid LB_API_HOSTS entry '${entry}'. Expected host:port[:weight].`,
				);
				continue;
			}

			const host = parts[0];
			const port = parseInt(parts[1], 10);

			if (!Number.isFinite(port)) {
				logger.warn(
					"LB",
					`Invalid LB_API_HOSTS port in '${entry}'. Expected a number.`,
				);
				continue;
			}

			const weight = parseWeight(parts[2]);
			nodes.push(new ApiNode(`api-${index + 1}`, host, port, weight));
		}
	}

	if (nodes.length > 0) {
		return nodes;
	}

	if (raw) {
		logger.warn(
			"LB",
			"LB_API_HOSTS is set but no valid nodes were parsed. Falling back to defaults.",
		);
	}

	const host = (process.env.LB_API_HOST ?? "localhost").trim();

	return LB_API_PORTS.map((port, index) => {
		const weight = parseWeight(process.env[`LB_WEIGHT_${index + 1}`]);
		return new ApiNode(`api-${index + 1}`, host, port, weight);
	});
}

function resolveClientIp(req: Request): string {
	const forwarded = req.headers["x-forwarded-for"];
	const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
	const fallback = req.socket.remoteAddress ?? "0.0.0.0";
	const ip = (raw ?? fallback).split(",")[0].trim();

	return ip.startsWith("::ffff:") ? ip.slice(7) : ip;
}

const nodes = buildApiNodes();
const loadBalancer = new LoadBalancer(nodes, parseStrategy(), logger);
loadBalancer.init();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
app.use(express.json({ limit: "20mb" }));

app.get("/api/v1/health/api", (_req: Request, res: Response) => {
	res.status(200).json({
		success: true,
		data: loadBalancer.getNodes(),
	});
});

app.all(/.*/, async (req: Request, res: Response) => {
	const clientIp = resolveClientIp(req);

	const result = await loadBalancer.forward(
		req.method,
		req.originalUrl,
		req.headers,
		req.body,
		clientIp,
	);

	if (result.body === undefined) {
		res.status(result.statusCode).end();
		return;
	}

	if (typeof result.body === "string") {
		res.status(result.statusCode).send(result.body);
		return;
	}

	res.status(result.statusCode).json(result.body);
});

const server = app.listen(PORT, () => {
	logger.info("LB", `Listening on http://localhost:${PORT}`);
});

const shutdown = (signal: string): void => {
	logger.info("LB", `Shutting down (${signal})`);
	loadBalancer.stop();
	server.close(() => process.exit(0));
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
