export const HEALTH_CHECK_TIMEOUT      = 2000;
export const HEALTH_CHECK_INTERVAL_MS  = 10000;

// Load balancer
export const LB_DEGRADED_LATENCY_MS    = 500;   //iznad ovog - DEGRADED
export const LB_DEFAULT_STRATEGY       = "round_robin";
export const LB_API_PORTS              = [3001, 3002, 3003]; // default API pool
