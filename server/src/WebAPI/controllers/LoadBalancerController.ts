import { Request, Response, Router } from "express";
import ILoadBalancer from "../../Domain/services/loadBalancer/ILoadBalancer";
import { LbStrategy }  from "../../Domain/enums/LbStrategy";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize }    from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole }     from "../../Domain/enums/UserRole";

export default class LoadBalancerController {
  private readonly router = Router();

  public constructor(private readonly lb: ILoadBalancer) {
    
    this.router.get("/status", authenticate, authorize(UserRole.ADMIN), this.getStatus.bind(this));

    this.router.patch("/strategy", authenticate, authorize(UserRole.ADMIN), this.setStrategy.bind(this));

    this.router.all("/proxy/*", this.proxy.bind(this));
  }


  private getStatus(req: Request, res: Response): void {
    const nodes = this.lb.getNodes().map(n => ({
      name:               n.name,
      url:                n.url,
      status:             n.status,
      weight:             n.weight,
      activeConnections:  n.activeConnections,
      successfulRequests: n.successfulRequests,
      failedRequests:     n.failedRequests,
      lastLatencyMs:      n.lastLatencyMs,
      lastCheck:          n.lastCheck,
    }));

    res.status(200).json({
      success:  true,
      strategy: this.lb.getStrategy(),
      nodes,
    });
  }

  private setStrategy(req: Request, res: Response): void {
    const { strategy } = req.body as { strategy?: string };
    const valid = Object.values(LbStrategy) as string[];

    if (!strategy || !valid.includes(strategy)) {
      res.status(400).json({
        success: false,
        message: `Invalid strategy. Valid values: ${valid.join(", ")}`,
      });
      return;
    }

    this.lb.setStrategy(strategy as LbStrategy);
    res.status(200).json({ success: true, strategy });
  }

  private async proxy(req: Request, res: Response): Promise<void> {
 
    const downstreamPath = req.path.replace(/^\/proxy/, "") || "/";
    const clientIp = (
      (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ??
      req.socket.remoteAddress ??
      "0.0.0.0"
    );

    const result = await this.lb.forward(
      req.method,
      downstreamPath,
      req.headers as Record<string, string | string[] | undefined>,
      req.body,
      clientIp,
    );

    res.status(result.statusCode).json(result.body);
  }

  public getRouter(): Router {
    return this.router;
  }
}
