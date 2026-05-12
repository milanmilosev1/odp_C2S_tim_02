import { PageHeader } from "../../components/ui/UI";

export default function AdminAuditPage() {
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Admin" title="Audit Log" />

      <div className="bg-white/2 border border-white/5 rounded-2xl p-6 min-h-125 flex flex-col">
        <h3 className="text-lg font-medium text-white mb-2">System Activity Log</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          Complete, paginated view of system changes and user actions.
        </p>
        
        {/* TODO: Add Paginated Audit Data Table */}
        <div className="flex-1 border border-dashed border-white/10 rounded-xl flex items-center justify-center mb-6">
          <p className="text-white/30 text-sm">Loading audit logs...</p>
        </div>

        {/* Pagination mock */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-white/40">Showing 0 of 0 entries</span>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-50">Previous</button>
            <button className="px-3 py-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}