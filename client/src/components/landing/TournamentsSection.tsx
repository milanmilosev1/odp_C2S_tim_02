import { useNavigate } from "react-router-dom";
import type { Tournament, Game } from "../../types/landing/types";

type TournamentsSectionProps = {
  tournamentsReady: boolean;
  tournamentsFilteredReady: boolean;
  filteredTournaments: Tournament[];
  tournamentStatusOptions: string[];
  tournamentFormatOptions: string[];
  tournamentStatusFilter: string | null;
  tournamentFormatFilter: string | null;
  tournamentGameFilter: string | null;
  hasTournamentFilters: boolean;
  games: Game[];
  onTournamentSelect?: (tournament: Tournament) => void;
  onStatusFilterToggle: (status: string) => void;
  onFormatFilterToggle: (format: string) => void;
  onGameFilterToggle: () => void;
  onClearFilters: () => void;
};

export function TournamentsSection({
  tournamentsReady,
  tournamentsFilteredReady,
  filteredTournaments,
  tournamentStatusOptions,
  tournamentFormatOptions,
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

  return (
    <section id="tournaments" className="max-w-6xl mx-auto px-6 pb-16">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/50">Tournament list</p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Live formats, prizes, and status</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/50">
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
              {status}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-white/50 mb-6">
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
            {format}
          </button>
        ))}
        <button
          type="button"
          onClick={onGameFilterToggle}
          className={`px-3 py-1 rounded-full border transition ${
            tournamentGameFilter
              ? "border-white/60 text-white"
              : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
          }`}
        >
          Game {tournamentGameFilter ? `: ${tournamentGameFilter}` : ": Any"}
        </button>
        {hasTournamentFilters && (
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
        {tournamentsReady ? (
          tournamentsFilteredReady ? (
            filteredTournaments.slice(0, 3).map((tournament) => (
              <button
                key={tournament.id}
                type="button"
                onClick={() => onTournamentSelect?.(tournament)}
                aria-haspopup={isSelectable ? "dialog" : undefined}
                className={`rounded-3xl border border-white/10 bg-white/5 p-5 flex flex-col gap-4 text-left transition ${
                  isSelectable ? "hover:border-white/30 hover:bg-white/10" : ""
                }`}
              >
                <div>
                  <p className="text-lg font-semibold">{tournament.name} - Start: {tournament.startDate?.split('T')[0]}</p>
                  <p className="text-sm text-white/60">{getGameName(tournament.gameId)} - {tournament.format}</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/50">Prize</span>
                  <span className="font-semibold">{tournament.prizePool}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/50">Status</span>
                  <span className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/60">{tournament.status}</span>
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
            <div key={index} className="rounded-3xl border border-white/10 bg-white/5 p-5 animate-pulse">
              <div className="h-4 w-2/3 bg-white/10 rounded mb-3" />
              <div className="h-3 w-1/2 bg-white/10 rounded mb-6" />
              <div className="h-3 w-full bg-white/10 rounded mb-2" />
              <div className="h-3 w-3/4 bg-white/10 rounded" />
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
