import { useEffect, useState, useCallback } from "react";
import { PageHeader, Spinner, NodeBadge } from "../../components/ui/UI";
import { readItem } from "../../helpers/local_storage";
import axios from "axios";

interface DbNode {
  name: string;
  host: string;
  port: number;
  status: "healthy" | "degraded" | "offline";
  lastCheck: string;
  successfulWrites: number;
  failedWrites: number;
}

// interface ApiNode {
//   id: string;
//   url: string;
//   healthy: boolean;
//   activeConnections: number;
//   weight?: number;
// }

interface ApiHealthStatus {
  status: "OK" | "ERROR";
  timestamp: string;
  latencyMs: number;
  message: string;
}

const BASE = import.meta.env.VITE_API_URL + "/health";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

function StatusDot({ status }: { status: "healthy" | "degraded" | "offline" | boolean }) {
  const isHealthy = status === "healthy" || status === true;
  const isDegraded = status === "degraded";
  const isOffline = status === "offline" || status === false;

  if (isHealthy)
    return <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" /> Online</span>;
  if (isDegraded)
    return <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" /> Degraded</span>;
  if (isOffline)
    return <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Offline</span>;
  return null;
}

function fmt(iso: string) {
  try { return new Date(iso).toLocaleTimeString(); } catch { return iso; }
}

export default function AdminHealthPage() {
  const [dbNodes, setDbNodes]     = useState<DbNode[]>([]);
  const [apiHealth, setApiHealth] = useState<ApiHealthStatus | null>(null);
  // const [apiNodes, setApiNodes]   = useState<ApiNode[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dbRes, apiRes] = await Promise.allSettled([
        axios.get<{ success: boolean; data: DbNode[] }>(`${BASE}/db`, { headers: authHeader() }),
        axios.get<{ success: boolean; data: ApiHealthStatus }>(`${BASE}/apis`, { headers: authHeader() }),
      ]);

      if (dbRes.status === "fulfilled" && dbRes.value.data.success) {
        setDbNodes(dbRes.value.data.data ?? []);
      }

      if (apiRes.status === "fulfilled" && apiRes.value.data.success) {
        setApiHealth(apiRes.value.data.data);
      }

      setLastRefresh(new Date());
    } catch (e) {
      setError("Failed to fetch health data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    // Auto-refresh every 10 seconds
    const timer = setInterval(fetchHealth, 10_000);
    return () => clearInterval(timer);
  }, [fetchHealth]);

  const dbStatusSummary = () => {
    if (dbNodes.length === 0) return "Unknown";
    if (dbNodes.every((n) => n.status === "healthy")) return "All Healthy";
    if (dbNodes.some((n) => n.status === "offline")) return "Degraded";
    return "Partial";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <PageHeader eyebrow="Admin" title="Database Cluster Health" />
        <div className="flex items-center gap-3">
          <p className="text-white/25 text-xs">
            Last refresh: {lastRefresh.toLocaleTimeString()}
          </p>
          <button
            onClick={fetchHealth}
            disabled={loading}
            className="text-xs text-white/40 hover:text-white/80 transition-colors px-3 py-1.5 rounded-lg border border-white/5 hover:border-white/15 disabled:opacity-30"
          >
            {loading ? <Spinner size={12} /> : "⟳ Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-red-500/20 bg-red-500/10 text-red-300 text-sm px-4 py-3 rounded-xl">{error}</div>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-widest">Database Nodes</h2>
          <span className="text-xs text-white/25">{dbStatusSummary()}</span>
        </div>

        {loading && dbNodes.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Spinner size={24} />
          </div>
        ) : dbNodes.length === 0 ? (
          <div className="bg-white/2 border border-white/5 rounded-2xl p-8 text-center text-white/25 text-sm italic">
            No database node data available.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dbNodes.map((node) => (
              <div
                key={node.name}
                className={`bg-white/[0.02] border rounded-2xl p-6 transition-colors ${
                  node.status === "healthy"
                    ? "border-emerald-500/20"
                    : node.status === "degraded"
                    ? "border-yellow-500/20"
                    : "border-red-500/20"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white capitalize">{node.name}</h3>
                  <NodeBadge status={node.status} />
                </div>

                <p className="text-white/30 text-xs mb-5 font-mono">
                  {node.host}:{node.port}
                </p>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/40">Status</span>
                    <span className={
                      node.status === "healthy" ? "text-emerald-400" :
                      node.status === "degraded" ? "text-yellow-400" : "text-red-400"
                    }>
                      <StatusDot status={node.status} />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40">Last Check</span>
                    <span className="text-white/60">{fmt(node.lastCheck)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40">Successful ops</span>
                    <span className="text-emerald-400">{node.successfulWrites}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40">Failed ops</span>
                    <span className={node.failedWrites > 0 ? "text-red-400" : "text-white/50"}>
                      {node.failedWrites}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40">Role</span>
                    <span className="text-white/60 capitalize">
                      {node.name === "master" ? "Read + Write" : "Read only"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-widest">API Server</h2>

        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
          {loading && !apiHealth ? (
            <div className="flex items-center justify-center py-8">
              <Spinner size={20} />
            </div>
          ) : apiHealth ? (
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${apiHealth.status === "OK" ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
                <span className="text-white font-medium">
                  {apiHealth.status === "OK" ? "Operational" : "Degraded"}
                </span>
              </div>
              <div className="flex gap-8 text-sm">
                <div>
                  <p className="text-white/30 text-xs mb-0.5">Latency</p>
                  <p className={`font-semibold ${apiHealth.latencyMs > 500 ? "text-yellow-400" : "text-emerald-400"}`}>
                    {apiHealth.latencyMs} ms
                  </p>
                </div>
                <div>
                  <p className="text-white/30 text-xs mb-0.5">Checked at</p>
                  <p className="text-white/60">{fmt(apiHealth.timestamp)}</p>
                </div>
                <div>
                  <p className="text-white/30 text-xs mb-0.5">Message</p>
                  <p className="text-white/60">{apiHealth.message}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-white/25 text-sm italic text-center py-4">API health data unavailable.</p>
          )}
        </div>
      </section>

      <section className="bg-white/[0.01] border border-white/5 rounded-2xl p-5">
        <p className="text-xs text-white/25 font-semibold uppercase tracking-widest mb-3">Legend</p>
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-white/50">Healthy — node responding normally</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-400" />
            <span className="text-white/50">Degraded — responding with high latency (&gt;500ms)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-white/50">Offline — node unreachable or returning errors</span>
          </div>
        </div>
      </section>
    </div>
  );
}
