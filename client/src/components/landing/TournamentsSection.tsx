import { useNavigate } from "react-router-dom";
import type { Tournament, Game } from "../../types/landing/types";

type TournamentsSectionProps = {
  tournamentsReady: boolean;
  tournamentsFilteredReady: boolean;
  filteredTournaments: Tournament[];
  tournamentStatusOptions: string[];
  tournamentFormatOptions: string[];
  tournamentGameOptions: { id: string; name: string }[];
  tournamentStatusFilter: string | null;
  tournamentFormatFilter: string | null;
  tournamentGameFilter: string | null;
  hasTournamentFilters: boolean;
  games: Game[];
  onTournamentSelect?: (tournament: Tournament) => void;
  onStatusFilterToggle: (status: string) => void;
  onFormatFilterToggle: (format: string) => void;
  onGameFilterToggle: (gameId: string) => void;
  onClearFilters: () => void;
};

export function TournamentsSection({
  tournamentsReady,
  tournamentsFilteredReady,
  filteredTournaments,
  tournamentStatusOptions,
  tournamentFormatOptions,
  tournamentGameOptions,
  tournamentStatusFilter,
  tournamentFormatFilter,
  tournamentGameFilter,
  hasTournamentFilters,
  games,
  onTournamentSelect,
  onStatusFilterToggle,
  onFormatFilterToggle,
  onGameFilterToggle,
  onClearFilters,
}: TournamentsSectionProps) {
  const isSelectable = Boolean(onTournamentSelect);
  const navigate = useNavigate();

  const getGameName = (gameId: number | string): string => {
    const game = games.find((g) => String(g.id) === String(gameId));
    return game ? game.name : `Game #${gameId}`;
  };

  const formatFilterLabel = (value: string): string => {
    return value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const formatTournamentDate = (value?: string): string => {
    if (!value) return "TBA";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "TBA";

    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const formatPrizePool = (value: string | number): string => {
    const amount = Number(value);
    if (Number.isNaN(amount)) return String(value);

    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(amount);
  };

  const statusClass = (status: string): string => {
    const normalizedStatus = status.toLowerCase();

    if (normalizedStatus.includes("open")) return "border-emerald-400/25 bg-emerald-400/10 text-emerald-300";
    if (normalizedStatus.includes("ongoing")) return "border-sky-400/25 bg-sky-400/10 text-sky-300";
    if (normalizedStatus.includes("closed")) return "border-amber-400/25 bg-amber-400/10 text-amber-300";
    if (normalizedStatus.includes("completed")) return "border-violet-400/25 bg-violet-400/10 text-violet-300";
    if (normalizedStatus.includes("cancelled")) return "border-red-400/25 bg-red-400/10 text-red-300";

    return "border-white/15 bg-white/8 text-white/65";
  };

  return (
    <section id="tournaments" className="max-w-6xl mx-auto px-6 pb-16">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/50">Tournament list</p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Live formats, prizes, and status</h2>
        </div>
        <div className="flex flex-col gap-2 text-xs text-white/50">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">Filter by status</p>
          <div className="flex flex-wrap items-center gap-2">
          {tournamentStatusOptions.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onStatusFilterToggle(status)}
              className={`px-3 py-1 rounded-full border transition ${
                status === tournamentStatusFilter
                  ? "border-white/60 text-white"
                  : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
              }`}
            >
              {formatFilterLabel(status)}
            </button>
          ))}
          </div>
        </div>
      </div>
      <div className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] lg:items-start">
        <div className="rounded-2xl border border-white/8 bg-white/4 p-4">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">Filter by format</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/50">
            {tournamentFormatOptions.map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => onFormatFilterToggle(format)}
                className={`px-3 py-1 rounded-full border transition ${
                  format === tournamentFormatFilter
                    ? "border-white/60 text-white"
                    : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
                }`}
              >
                {formatFilterLabel(format)}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-white/4 p-4">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">Filter by game</p>
          <div className="grid grid-cols-2 gap-2 text-xs text-white/50 sm:grid-cols-3 lg:grid-cols-5">
            {tournamentGameOptions.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onGameFilterToggle(game.id)}
                className={`px-3 py-1 rounded-full border transition ${
                  game.id === tournamentGameFilter
                    ? "border-white/60 text-white"
                    : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
                }`}
              >
                {game.name}
              </button>
            ))}
          </div>
        </div>

        {hasTournamentFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full border border-white/30 px-4 py-2 text-xs text-white/80 transition hover:border-white/60"
          >
            Clear filters
          </button>
        )}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {tournamentsReady ? (
          tournamentsFilteredReady ? (
            filteredTournaments.slice(0, 3).map((tournament) => (
              <button
                key={tournament.id}
                type="button"
                onClick={() => onTournamentSelect?.(tournament)}
                aria-haspopup={isSelectable ? "dialog" : undefined}
                className={`group relative min-h-[330px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 p-5 text-left shadow-2xl shadow-black/20 transition-all duration-300 ${
                  isSelectable ? "hover:-translate-y-1 hover:border-white/25 hover:bg-[#111824]" : ""
                }`}
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-sky-400/10 to-transparent opacity-70 transition-opacity group-hover:opacity-100" />

                <div className="relative flex h-full flex-col">
                  <div className="flex h-24 items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/35">
                        {getGameName(tournament.gameId)}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-white">
                        {tournament.name}
                      </h3>
                    </div>
                    <span className={`shrink-0 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${statusClass(String(tournament.status))}`}>
                      {tournament.status}
                    </span>
                  </div>

                  <div className="mt-5 h-20 rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                      Format
                    </p>
                    <p className="mt-1 text-sm font-medium text-white/80">{tournament.format}</p>
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                          Prize
                        </p>
                        <p className="mt-1 font-semibold text-white">
                          {formatPrizePool(tournament.prizePool)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                          Starts
                        </p>
                        <p className="mt-1 font-semibold text-white">
                          {formatTournamentDate(tournament.startDate)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
              No tournaments match the current filters.
            </div>
          )
        ) : (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="min-h-[330px] rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 p-5 animate-pulse">
              <div className="flex justify-between gap-4">
                <div className="w-full">
                  <div className="h-3 w-24 bg-white/10 rounded mb-4" />
                  <div className="h-6 w-2/3 bg-white/10 rounded" />
                </div>
                <div className="h-7 w-24 rounded-full bg-white/10" />
              </div>
              <div className="mt-6 h-16 rounded-2xl bg-white/8" />
              <div className="mt-16 grid grid-cols-2 gap-3">
                <div className="h-16 rounded-2xl bg-white/8" />
                <div className="h-16 rounded-2xl bg-white/8" />
              </div>
            </div>
          ))
        )}
      </div>
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={() => navigate("/all-tournaments")}
          className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition"
        >
          Show All Tournaments
        </button>
      </div>
    </section>
  );
}
