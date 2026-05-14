import { useEffect, useState } from "react";
import { PageHeader } from "../../components/ui/UI";
import type { Tournament } from "../../types/landing/types";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";

export default function AdminTournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);

 useEffect(() => {
  const fetchTournaments = async () => {
    const response = await tournametsApi.getAll();
    setTournaments(response.data ?? []);
  };

  fetchTournaments();
}, []);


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
        
        {tournaments.length === 0 ? (
          <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
            <p className="text-white/30 text-sm">No tournaments found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tournaments.map((tournament) => (
              <div key={tournament.id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="text-white font-medium">{tournament.name}</h4>
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/20">
                    {tournament.status}
                  </span>
                </div>
                <div className="text-sm text-white/50 space-y-1">
                  <p>Game: <span className="text-white/80">{tournament.game}</span></p>
                  <p>Format: <span className="text-white/80">{tournament.format}</span></p>
                </div>
                <div className="pt-2 mt-2 border-t border-white/10 flex justify-end">
                  <button className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors">
                    Manage
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}