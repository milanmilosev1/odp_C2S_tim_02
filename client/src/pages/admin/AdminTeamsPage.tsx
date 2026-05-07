import { PageHeader } from "../../components/ui/UI";

export default function AdminTeamsPage() {
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Admin" title="Applied Teams" />

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
        <h3 className="text-lg font-medium text-white mb-2">Teams Overview</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          View all teams that have applied to your tournaments. Admins have read-only access to team data.
        </p>
        
        {/* TODO: Add Read-Only Data Table for Teams */}
        <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
          <p className="text-white/30 text-sm">No teams found.</p>
        </div>
      </div>
    </div>
  );
}