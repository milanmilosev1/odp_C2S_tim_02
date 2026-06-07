import { ApiNode } from "../Domain/models/ApiNode";
import { LbStrategy } from "../Domain/enums/LbStrategy";
import {
  LB_API_PORTS,
  LB_DEFAULT_STRATEGY,
} from "../Domain/constants/Constants";
import { ILoggerService } from "../Domain/services/logger/ILoggerService";

export function parsePort(rawPort: string | undefined, fallback: number): number {
  const parsedPort = parseInt(rawPort ?? String(fallback), 10);
  return Number.isFinite(parsedPort) ? parsedPort : fallback;
}

function parseWeight(raw?: string): number {
  const weight = parseInt(raw ?? "1", 10);
  return Number.isFinite(weight) && weight > 0 ? weight : 1;
}

export function parseStrategy(logger: ILoggerService): LbStrategy {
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

export function buildApiNodes(logger: ILoggerService): ApiNode[] {
  const raw = (process.env.LB_API_HOSTS ?? "").trim();
  const nodes: ApiNode[] = [];

  if (raw) {
    const entries = raw
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);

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
