import "dotenv/config";
import { LoadBalancer } from "./WebAPI/LoadBalancer";
import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { createApp } from "./WebAPI/app";
import {
  buildApiNodes,
  parsePort,
  parseStrategy,
} from "./WebAPI/loadBalancerConfig";

const logger = new ConsoleLoggerService();
const PORT = parsePort(process.env.LB_PORT, 4000);

const nodes = buildApiNodes(logger);
const loadBalancer = new LoadBalancer(nodes, parseStrategy(logger), logger);
loadBalancer.init();

const app = createApp(loadBalancer);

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
