import { useNavigate } from "react-router-dom";
import type { Game } from "../../types/landing/types";

type GamesSectionProps = {
  gamesReady: boolean;
  gamesFilteredReady: boolean;
  filteredGames: Game[];
  gameGenreOptions: string[];
  gameGenreFilter?: string;
  onGameSelect: (game: Game) => void;
  onGenreFilterToggle: (genre: string) => void;
  onClearFilters: () => void;
};

export function GamesSection({
  gamesReady,
  gamesFilteredReady,
  filteredGames,
  gameGenreOptions,
  gameGenreFilter,
  onGameSelect,
  onGenreFilterToggle,
  onClearFilters,
}: GamesSectionProps) {
  const navigate = useNavigate();

  return (
    <section id="games" className="max-w-6xl mx-auto px-6 pb-16">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/50">Games catalogue</p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Every game linked to tournaments</h2>
        </div>
      </div>

      <div className="mb-8 rounded-2xl border border-white/8 bg-white/4 p-4">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">Filter by genre</p>
        <div className="grid grid-cols-2 gap-2 text-xs text-white/50 sm:grid-cols-3 lg:grid-cols-5">
          <button
            type="button"
            onClick={onClearFilters}
            className={`px-3 py-1 rounded-full border transition ${
              !gameGenreFilter
                ? "border-white/60 text-white"
                : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
            }`}
          >
            All genres
          </button>

          {gameGenreOptions.map((genre) => (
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
          ))}
        </div>

        {gameGenreOptions.length === 0 && (
          <p className="mt-3 text-xs text-white/35">Genres will appear here when games are loaded.</p>
        )}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {gamesReady ? (
          gamesFilteredReady ? (
            filteredGames.slice(0, 3).map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onGameSelect(game)}
                aria-haspopup="dialog"
                className="group flex min-h-[390px] flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/80 text-left shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-[#111824] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <div className="relative h-56 w-full overflow-hidden bg-[#141b26]">
                  {game.logo ? (
                    <img
                      src={game.logo}
                      alt={`${game.name} logo`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-sky-500/20 via-violet-500/10 to-emerald-500/15">
                      <span className="text-5xl font-black uppercase text-white/30">
                        {game.name.slice(0, 1)}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#0d1117] to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <h3 className="text-left text-xl font-semibold tracking-tight text-white">
                    {game.name}
                  </h3>

                  <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                        Genre
                      </p>
                      <p className="mt-1 truncate text-white/80">{game.genre}</p>
                    </div>
                    <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                        Team size
                      </p>
                      <p className="mt-1 text-white/80">{game.maxTeamSize}</p>
                    </div>
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
              No games match the current filters.
            </div>
          )
        ) : (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/80 animate-pulse">
              <div className="h-56 w-full bg-white/10" />
              <div className="p-6">
                <div className="h-5 w-1/2 bg-white/10 rounded mb-4" />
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
          onClick={() => navigate("/all-games")}
          className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition"
        >
          Show All Games
        </button>
      </div>
    </section>
  );
}
