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
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/50">Teams</p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Profiles, captains, and roster depth</h2>
        </div>
      </div>

      <div className="mb-8 rounded-2xl border border-white/8 bg-white/4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <label className="block flex-1">
            <span className="mb-3 block text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">
              Filter by team name or tag
            </span>
            <input
              value={teamTagFilter}
              onChange={(event) => onTeamFilterChange(event.target.value)}
              placeholder="Search teams..."
              className="w-full rounded-2xl border border-white/15 bg-[#0d1117] px-4 py-3 text-sm text-white/80 placeholder:text-white/35 transition focus:outline-none focus:border-white/40"
            />
          </label>

        {hasTeamFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full border border-white/30 px-4 py-2 text-xs text-white/80 transition hover:border-white/60"
          >
            Clear filters
          </button>
        )}
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {teamsReady ? (
          teamsFilteredReady ? (
            filteredTeams.slice(0, 3).map((team) => (
              <article
                key={team.id} 
                onClick={() => navigate(`/team/${team.id}`)}
                className="group flex min-h-[330px] cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-[#111824]"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[#141b26]">
                  <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-emerald-500/15 via-sky-500/10 to-violet-500/15">
                    {team.logo ? (
                      <img
                        src={team.logo}
                        alt={`${team.name} logo`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-6xl font-black uppercase text-white/30">
                        {team.name.slice(0, 1)}
                      </span>
                    )}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#0d1117] to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/35">
                      {team.tag}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-white group-hover:text-blue-300 transition-colors">
                      {team.name}
                    </h3>
                  </div>

                  <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                        Members
                      </p>
                      <p className="mt-1 font-semibold text-white">{team.members}</p>
                    </div>
                    <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                        Profile
                      </p>
                      <p className="mt-1 font-semibold text-white/80">View</p>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
              No teams match the current filters.
            </div>
          )
        ) : (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="min-h-[330px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 animate-pulse">
              <div className="h-44 w-full bg-white/10" />
              <div className="p-6">
                <div className="h-3 w-20 bg-white/10 rounded mb-4" />
                <div className="h-6 w-2/3 bg-white/10 rounded" />
                <div className="mt-8 grid grid-cols-2 gap-3">
                  <div className="h-16 rounded-2xl bg-white/8" />
                  <div className="h-16 rounded-2xl bg-white/8" />
                </div>
              </div>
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
