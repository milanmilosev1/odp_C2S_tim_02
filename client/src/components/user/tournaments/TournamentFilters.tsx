import type { Game } from "../../../types/landing/types";

type TournamentFiltersProps = {
  games: Game[];
  searchTerm: string;
  filterGameId: string;
  filterStatus: string;
  filterFormat: string;
  isFilterActive: boolean;
  onSearchTermChange: (value: string) => void;
  onFilterGameIdChange: (value: string) => void;
  onFilterStatusChange: (value: string) => void;
  onFilterFormatChange: (value: string) => void;
  onResetFilters: () => void;
};

const selectStyle =
  "bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-[10px] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none cursor-pointer uppercase tracking-wider transition-all hover:border-white/20 w-full";

export function TournamentFilters({
  games,
  searchTerm,
  filterGameId,
  filterStatus,
  filterFormat,
  isFilterActive,
  onSearchTermChange,
  onFilterGameIdChange,
  onFilterStatusChange,
  onFilterFormatChange,
  onResetFilters,
}: TournamentFiltersProps) {
  return (
    <div className="space-y-4 mb-8">
      <input
        type="text"
        placeholder="SEARCH TOURNAMENTS..."
        className="w-full bg-[#0d1117]/50 border border-white/10 rounded-xl px-5 py-4 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] outline-none transition-all placeholder:text-white/10 focus:border-blue-500/30"
        value={searchTerm}
        onChange={(e) => onSearchTermChange(e.target.value)}
      />

      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="grid grid-cols-3 gap-3 flex-1 w-full">
          <select
            className={selectStyle}
            value={filterGameId}
            onChange={(e) => onFilterGameIdChange(e.target.value)}
          >
            <option value="all">ALL GAMES</option>
            {games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name.toUpperCase()}
              </option>
            ))}
          </select>

          <select
            className={selectStyle}
            value={filterFormat}
            onChange={(e) => onFilterFormatChange(e.target.value)}
          >
            <option value="all">ALL FORMATS</option>
            <option value="single_elimination">SINGLE ELIM</option>
            <option value="double_elimination">DOUBLE ELIM</option>
            <option value="round_robin">ROUND ROBIN</option>
          </select>

          <select
            className={selectStyle}
            value={filterStatus}
            onChange={(e) => onFilterStatusChange(e.target.value)}
          >
            <option value="all">ALL STATUSES</option>
            <option value="upcoming">UPCOMING</option>
            <option value="registration_open">OPEN</option>
            <option value="registration_closed">CLOSED</option>
            <option value="ongoing">LIVE</option>
          </select>
        </div>

        {isFilterActive && (
          <button
            onClick={onResetFilters}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-wider hover:bg-red-500/20 hover:border-red-500/40 transition-all shrink-0 whitespace-nowrap"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}
