import { PageHeader } from "../../components/ui/UI";

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Admin" title="Control Panel Overview" />
      
      <div className="bg-white/2 border border-white/5 rounded-2xl p-6">
        <p className="text-white/50 text-sm">Welcome to the adming dashboard</p>
      </div>
    </div>
  );
}
