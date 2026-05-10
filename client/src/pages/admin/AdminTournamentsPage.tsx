import { PageHeader } from "../../components/ui/UI";

export default function AdminTournamentsPage() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <PageHeader eyebrow="Admin" title="Tournaments & Applications" />
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium">
          + Create Tournament
        </button>
      </div>

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
        <h3 className="text-lg font-medium text-white mb-2">Active Tournaments</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          Manage your tournaments and review team applications here.
        </p>
        
        {/* TODO: Add Data Table / List of Tournaments and Application Queue */}
        <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
          <p className="text-white/30 text-sm">No tournaments found.</p>
        </div>
      </div>
    </div>
  );
}