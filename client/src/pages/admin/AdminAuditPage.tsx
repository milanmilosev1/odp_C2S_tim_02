import { useEffect, useState, useCallback } from "react";
import { PageHeader, Spinner, ErrorBox } from "../../components/ui/UI";
import { readItem } from "../../helpers/local_storage";
import axios from "axios";

type AuditDetails = string | number | boolean | Record<string, string | number | boolean | undefined> | Array<string | number | boolean>;

interface AuditLog {
  id: number;
  userId?: number;
  action: string;
  entity?: string;
  entityId?: number;
  details?: AuditDetails;
  ipAddress?: string;
  createdAt: string;
}

interface AuditPage {
  logs: AuditLog[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const BASE = import.meta.env.VITE_API_URL + "/audits";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const ACTION_COLORS: Record<string, string> = {
  LOGIN:    "text-sky-400",
  LOGOUT:   "text-slate-400",
  CREATE:   "text-emerald-400",
  UPDATE:   "text-yellow-400",
  DELETE:   "text-red-400",
  REGISTER: "text-violet-400",
};

function actionColor(action: string) {
  const key = action?.toUpperCase();
  for (const [k, v] of Object.entries(ACTION_COLORS)) {
    if (key?.startsWith(k)) return v;
  }
  return "text-white/50";
}

export default function AdminAuditPage() {
  const [data, setData]       = useState<AuditPage>();
  const [page, setPage]       = useState(1);
  const [pageSize]            = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  const fetchLogs = useCallback(async (p: number) => {
  setLoading(true);
  setError("");

  try {
    const res = await axios.get(
      `${BASE}?page=${p}&pageSize=${pageSize}`,
      { headers: authHeader() }
    );

    console.log("AUDIT RESPONSE:", res.data);

    if (!res.data?.success) {
      setError(res.data?.message ?? "Failed to load audit logs.");
      setData(undefined);
      return;
    }

    const payload = res.data.data;

    const normalizedData: AuditPage = Array.isArray(payload)
      ? {
          logs: payload,
          total: payload.length,
          page: p,
          pageSize,
          totalPages: 1,
        }
      : {
          logs: payload?.logs ?? [],
          total: payload?.total ?? payload?.logs?.length ?? 0,
          page: payload?.page ?? p,
          pageSize: payload?.pageSize ?? pageSize,
          totalPages: payload?.totalPages ?? 1,
        };

    setData(normalizedData);
  } catch (e) {
    console.error("AUDIT ERROR:", e);

    setError(
      axios.isAxiosError(e)
        ? (e.response?.data as { message?: string })?.message ?? "Server error"
        : "Connection error"
    );
  } finally {
    setLoading(false);
  }
}, [pageSize]);

  useEffect(() => { fetchLogs(page); }, [page, fetchLogs]);

  const goTo = (p: number) => {
    if (!data) return;
    if (p < 1 || p > data.totalPages) return;
    setPage(p);
  };

  const fmt = (iso: string) => {
    try { return new Date(iso).toLocaleString(); } catch { return iso; }
  };

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Admin" title="Audit Log" />

      <div className="bg-white/2 border border-white/5 rounded-2xl p-6 min-h-125 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium text-white">System Activity Log</h3>
          <button
            onClick={() => fetchLogs(page)}
            className="text-xs text-white/30 hover:text-white/70 transition-colors px-3 py-1 rounded-lg border border-white/5 hover:border-white/15"
          >
            Refresh
          </button>
        </div>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          Complete, paginated view of system changes and user actions.
        </p>

        {error && <ErrorBox message={error} />}

        <div className="flex-1 overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Spinner size={28} />
            </div>
          ) : !data || data.logs.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-white/20 text-sm italic">
              No audit records found.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/25 text-xs uppercase tracking-wider">
                  <th className="text-left py-2 pr-4 font-medium">#</th>
                  <th className="text-left py-2 pr-4 font-medium">Timestamp</th>
                  <th className="text-left py-2 pr-4 font-medium">User ID</th>
                  <th className="text-left py-2 pr-4 font-medium">Action</th>
                  <th className="text-left py-2 pr-4 font-medium">Entity</th>
                  <th className="text-left py-2 pr-4 font-medium">Entity ID</th>
                  <th className="text-left py-2 pr-4 font-medium">IP Address</th>
                  <th className="text-left py-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.logs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-t border-white/5 hover:bg-white/2 transition-colors"
                  >
                    <td className="py-3 pr-4 text-white/30 font-mono text-xs">{log.id}</td>
                    <td className="py-3 pr-4 text-white/60 whitespace-nowrap">{fmt(log.createdAt)}</td>
                    <td className="py-3 pr-4 text-white/50 font-mono text-xs">
                      {log.userId ?? <span className="text-white/20 italic">system</span>}
                    </td>
                    <td className={`py-3 pr-4 font-semibold tracking-wide ${actionColor(log.action)}`}>
                      {log.action}
                    </td>
                    <td className="py-3 pr-4 text-white/50">{log.entity ?? "—"}</td>
                    <td className="py-3 pr-4 text-white/40 font-mono text-xs">{log.entityId ?? "—"}</td>
                    <td className="py-3 pr-4 text-white/30 font-mono text-xs">{log.ipAddress ?? "—"}</td>
                    <td className="py-3 text-white/30 text-xs max-w-xs truncate">
                      {log.details ? JSON.stringify(log.details) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex justify-between items-center text-sm mt-6 pt-4 border-t border-white/5">
          <span className="text-white/40">
            {data
              ? `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, data.total)} of ${data.total} entries`
              : "Loading..."}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goTo(page - 1)}
              disabled={page <= 1 || loading}
              className="px-3 py-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              ← Previous
            </button>

            {data && Array.from({ length: data.totalPages }, (_, i) => i + 1)
              .filter((p) => Math.abs(p - page) <= 2)
              .map((p) => (
                <button
                  key={p}
                  onClick={() => goTo(p)}
                  disabled={loading}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    p === page
                      ? "bg-white/15 text-white border border-white/20"
                      : "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {p}
                </button>
              ))}

            <button
              onClick={() => goTo(page + 1)}
              disabled={!data || page >= data.totalPages || loading}
              className="px-3 py-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
