import { Spinner } from "../../ui/UI";
import type { Tournament } from "../../../types/landing/types";

export function TournamentPicker({
  tournaments,
  games,
  selectedTournamentId,
  selectedGameId,
  loading,
  onSelectTournament,
  onSelectGame
}: {
  tournaments: Tournament[];
  games: { id: number | string; name: string }[];
  selectedTournamentId?: number;
  selectedGameId?: number;
  loading: boolean;
  onSelectTournament: (id: number) => void;
  onSelectGame: (id?: number) => void;
}) {
  const visibleTournaments =
    selectedGameId === undefined
      ? tournaments
      : tournaments.filter((tournament) => Number(tournament.gameId) === Number(selectedGameId));

  return (
    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
      <label className="block text-xs font-bold text-white/30 uppercase tracking-widest mb-3">
        Select Tournament
      </label>
      <div className="flex items-center gap-3 mb-4">
        <div className="text-xs text-white/40">Filter by game:</div>
        <select
          value={selectedGameId ?? ""}
          onChange={(e) => onSelectGame(e.target.value ? Number(e.target.value) : undefined)}
          className="bg-white/5 border border-white/10 text-white/80 rounded-lg px-3 py-1 text-sm"
        >
          <option className="bg-black" value="">All games</option>
          {games.map((game) => (
            <option className="bg-black" key={game.id} value={game.id}>{game.name}</option>
          ))}
        </select>
        {selectedGameId !== undefined && (
          <button
            onClick={() => onSelectGame(undefined)}
            className="px-2 py-1 text-sm bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <Spinner size={16} />
      ) : (
        <div className="flex flex-wrap gap-2">
          {visibleTournaments.map((tournament) => (
            <button
              key={tournament.id}
              onClick={() => onSelectTournament(Number(tournament.id))}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                selectedTournamentId === Number(tournament.id)
                  ? "bg-blue-500/20 border-blue-500/40 text-blue-300"
                  : "border-white/10 text-white/50 hover:border-white/20 hover:text-white bg-white/[0.03]"
              }`}
            >
              {tournament.name}
            </button>
          ))}
          {tournaments.length === 0 && (
            <p className="text-white/25 text-sm italic">No tournaments available.</p>
          )}
        </div>
      )}
    </div>
  );
}
