import { useNavigate } from "react-router-dom";
import type { Team } from "../../types/landing/types";

type TeamsSectionProps = {
  teamsReady: boolean;
  teamsFilteredReady: boolean;
  filteredTeams: Team[];
  teamTagFilter: string;
  hasTeamFilters: boolean;
  onTeamFilterChange: (value: string) => void;
  onClearFilters: () => void;
};

export function TeamsSection({
  teamsReady,
  teamsFilteredReady,
  filteredTeams,
  teamTagFilter,
  hasTeamFilters,
  onTeamFilterChange,
  onClearFilters,
}: TeamsSectionProps) {
  const navigate = useNavigate();

  return (
    <section id="teams" className="max-w-6xl mx-auto px-6 pb-16">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/50">Teams</p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Profiles, captains, and roster depth</h2>
        </div>
        <span className="text-xs text-white/50">Search by name or tag</span>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-white/50 mb-6">
        <input
          value={teamTagFilter}
          onChange={(event) => onTeamFilterChange(event.target.value)}
          placeholder="Filter by team name or tag"
          className="w-48 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80 placeholder:text-white/35 focus:outline-none focus:border-white/40"
        />
        {hasTeamFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="px-3 py-1 rounded-full border border-white/30 text-white/80 hover:border-white/60 transition"
          >
            Clear filters
          </button>
        )}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {teamsReady ? (
          teamsFilteredReady ? (
            filteredTeams.slice(0, 3).map((team) => (
              <div 
                key={team.id} 
                onClick={() => navigate(`/team/${team.id}`)}
                className="rounded-3xl border border-white/10 bg-white/5 p-5 cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-lg font-semibold group-hover:text-blue-400 transition-colors">{team.name}</p>
                    <p className="text-xs uppercase tracking-[0.28em] text-white/50">{team.tag}</p>
                  </div>
                  <div className="h-10 w-10 rounded-2xl border border-white/15 bg-[#f6f2e8] text-[#0b0f14] flex items-center justify-center text-xs font-semibold overflow-hidden">
                    {team.logo ? (
                      <img src={team.logo} alt={team.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{team.name[0]?.toUpperCase()}</span>
                    )}
                  </div>
                </div>
                <p className="text-sm text-white/60">{team.members} active members</p>
              </div>
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
              No teams match the current filters.
            </div>
          )
        ) : (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-3xl border border-white/10 bg-white/5 p-5 animate-pulse">
              <div className="h-4 w-2/3 bg-white/10 rounded mb-3" />
              <div className="h-3 w-1/2 bg-white/10 rounded mb-6" />
              <div className="h-3 w-1/3 bg-white/10 rounded" />
            </div>
          ))
        )}
      </div>
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={() => navigate("/all-teams")}
          className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition"
        >
          Show All Teams
        </button>
      </div>
    </section>
  );
}
