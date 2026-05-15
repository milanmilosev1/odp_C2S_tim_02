import { useNavigate } from "react-router-dom";
import type { Game } from "../../types/landing/types";

type GamesSectionProps = {
  gamesReady: boolean;
  gamesFilteredReady: boolean;
  filteredGames: Game[];
  gameGenreOptions: string[];
  gameGenreFilter: string | null;
  hasGameFilters: boolean;
  onGenreFilterToggle: (genre: string) => void;
  onClearFilters: () => void;
};

export function GamesSection({
  gamesReady,
  gamesFilteredReady,
  filteredGames,
  gameGenreOptions,
  gameGenreFilter,
  hasGameFilters,
  onGenreFilterToggle,
  onClearFilters,
}: GamesSectionProps) {
  const navigate = useNavigate();

  return (
    <section id="games" className="max-w-6xl mx-auto px-6 pb-16">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/50">Games catalogue</p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Every game linked to tournaments</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/50">
          <span className="px-3 py-1 rounded-full border border-white/15 bg-white/5">All genres</span>
          <span className="px-3 py-1 rounded-full border border-white/15 bg-white/5">Trending</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-white/50 mb-6">
        {gameGenreOptions.length > 0 ? (
          gameGenreOptions.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => onGenreFilterToggle(genre)}
              className={`px-3 py-1 rounded-full border transition ${
                genre === gameGenreFilter
                  ? "border-white/60 text-white"
                  : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
              }`}
            >
              {genre}
            </button>
          ))
        ) : (
          <span className="px-3 py-1 rounded-full border border-white/15 bg-white/5">Genres will appear here</span>
        )}
        {hasGameFilters && (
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
        {gamesReady ? (
          gamesFilteredReady ? (
            filteredGames.slice(0, 3).map((game) => (
              <div key={game.id} className="rounded-3xl border border-white/10 bg-white/5 p-5 flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold">{game.name}</p>
                  <p className="text-sm text-white/60">{game.genre} - up to {game.maxTeamSize} players</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-[0.28em] text-white/50">Active</p>
                  <p className="text-lg font-semibold">{game.activeTournaments}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
              No games match the current filters.
            </div>
          )
        ) : (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-3xl border border-white/10 bg-white/5 p-5 animate-pulse">
              <div className="h-4 w-1/2 bg-white/10 rounded mb-3" />
              <div className="h-3 w-2/3 bg-white/10 rounded" />
            </div>
          ))
        )}
      </div>
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={() => navigate("/all-games")}
          className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition"
        >
          Show All Games
        </button>
      </div>
    </section>
  );
}
