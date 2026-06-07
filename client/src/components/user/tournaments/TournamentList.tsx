import type { Tournament } from "../../../types/landing/types";

type TournamentListProps = {
  tournaments: Tournament[];
  selectedTournamentId?: string | number;
  watchedTournamentIds: number[];
  watchlistActionId?: number;
  isLoading: boolean;
  getGameName: (gameId: number) => string;
  onTournamentSelect: (tournament: Tournament) => void;
  onToggleWatchlist: (tournamentId: number) => void;
};

export function TournamentList({
  tournaments,
  selectedTournamentId,
  watchedTournamentIds,
  watchlistActionId,
  isLoading,
  getGameName,
  onTournamentSelect,
  onToggleWatchlist,
}: TournamentListProps) {
  if (isLoading) {
    return (
      <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
        Synchronizing...
      </p>
    );
  }

  if (tournaments.length === 0) {
    return (
      <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
        No tournaments found
      </p>
    );
  }

  return (
    <>
      {tournaments.map((tournament) => {
        const tournamentId = Number(tournament.id);
        const isWatched = watchedTournamentIds.includes(tournamentId);
        const isActionRunning = watchlistActionId === tournamentId;

        return (
          <div
            key={tournament.id}
            onClick={() => onTournamentSelect(tournament)}
            className={`p-6 rounded-2xl border transition-all cursor-pointer ${
              selectedTournamentId === tournament.id
                ? "bg-blue-500/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                : "bg-white/3 border-white/5 hover:border-white/20"
            }`}
          >
            <div className="flex justify-between items-start gap-4">
              <div className="min-w-0">
                <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
                  {getGameName(tournament.gameId)}
                </p>
                <h4 className="text-xl font-black uppercase tracking-tight">
                  {tournament.name}
                </h4>
                <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest mt-2">
                  {tournament.format
                    ? String(tournament.format).replace("_", " ").toUpperCase()
                    : ""}
                </p>
              </div>

              <div className="text-right flex flex-col items-end gap-3 shrink-0">
                <span
                  className={`px-3 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
                    String(tournament.status).toLowerCase().includes("ongoing")
                      ? "bg-amber-500/10 text-amber-400"
                      : String(tournament.status).toLowerCase().includes("open")
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-white/5 text-white/40"
                  }`}
                >
                  {String(tournament.status).toLowerCase().includes("ongoing")
                    ? "LIVE"
                    : String(tournament.status).replace("_", " ").toUpperCase()}
                </span>

                <p className="text-green-400 text-[11px] font-black tracking-wider">
                  {typeof tournament.prizePool === "number"
                    ? `$${tournament.prizePool.toLocaleString()}`
                    : tournament.prizePool}
                </p>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleWatchlist(tournamentId);
                  }}
                  disabled={isActionRunning}
                  className={`px-4 py-2 rounded-lg border text-[9px] font-black uppercase tracking-[0.2em] transition-all disabled:opacity-50 disabled:cursor-wait ${
                    isWatched
                      ? "bg-blue-500/20 border-blue-400/40 text-blue-300 hover:bg-blue-500/30"
                      : "bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/30"
                  }`}
                >
                  {isActionRunning ? "..." : isWatched ? "Watching" : "Watch"}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
