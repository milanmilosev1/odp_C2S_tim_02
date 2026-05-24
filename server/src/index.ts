import "dotenv/config";
import app, { db, lb, logger } from "./app";

const PORT = parseInt(process.env.PORT ?? "4000", 10);

async function start(): Promise<void> {

  await db.init();

  lb.init();

  app.listen(PORT, () => {
    logger.info("Server", `Running at http://localhost:${PORT}/api/v1`);
    logger.info("Server", `LB strategy: ${lb.getStrategy()}`);
    logger.info("Server", `LB nodes: ${lb.getNodes().map(n => `${n.name}(${n.url})`).join(", ")}`);
  });
}

start().catch((err) => logger.error("Server", "Fatal startup error", err));
