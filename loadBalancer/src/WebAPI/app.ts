import express, { Request, Response } from "express";
import cors from "cors";
import ILoadBalancer from "../Domain/services/loadBalancer/ILoadBalancer";
import { resolveClientIp } from "./clientIp";

export function createApp(loadBalancer: ILoadBalancer): express.Express {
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

  return app;
}
