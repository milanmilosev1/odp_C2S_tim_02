import { PageHeader } from "../../components/ui/UI";

export default function AdminHealthPage() {
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Admin" title="Database Cluster Health" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-white">Master Node</h3>
            <span className="flex items-center gap-2 text-xs font-medium text-green-400 bg-green-400/10 px-2 py-1 rounded-md">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Online
            </span>
          </div>
          <p className="text-white/50 text-sm mb-4">Handles all write operations and replicates to slaves.</p>
          {/* TODO: Integrate Real-time Master Node Metrics */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm"><span className="text-white/40">Connections</span><span className="text-white">0</span></div>
            <div className="flex justify-between text-sm"><span className="text-white/40">Uptime</span><span className="text-white">-</span></div>
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-white">Slave Replicas</h3>
            <span className="flex items-center gap-2 text-xs font-medium text-green-400 bg-green-400/10 px-2 py-1 rounded-md">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Syncing
            </span>
          </div>
          <p className="text-white/50 text-sm mb-4">Handles read operations for scaling.</p>
          {/* TODO: Integrate Real-time Slave Node Metrics */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm"><span className="text-white/40">Replication Delay</span><span className="text-white">0ms</span></div>
            <div className="flex justify-between text-sm"><span className="text-white/40">Slave IO Running</span><span className="text-white">-</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}