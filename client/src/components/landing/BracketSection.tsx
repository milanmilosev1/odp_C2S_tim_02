import { BracketDiagram } from "./BracketDiagram";

type BracketSectionProps = {
    matchRoundOptions: string[];
    matchStatusOptions: string[];
    matchRoundFilter: string | null;
    matchStatusFilter: string | null;
    matchTeamFilter: string | null;
    hasMatchFilters: boolean;
    onRoundFilterToggle: (round: string) => void;
    onStatusFilterToggle: (status: string) => void;
    onTeamFilterToggle: () => void;
    onClearFilters: () => void;
};

export function BracketSection({
    matchRoundOptions,
    matchStatusOptions,
    matchRoundFilter,
    matchStatusFilter,
    matchTeamFilter,
    hasMatchFilters,
    onRoundFilterToggle,
    onStatusFilterToggle,
    onTeamFilterToggle,
    onClearFilters,
}: BracketSectionProps) {
    return (
      <section id="bracket" className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-white/50">Bracket view</p>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Connected rounds with clear progression</h2>
          </div>
          <span className="text-xs text-white/50">Filter by round, status, or team</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/50 mb-6">
          {matchRoundOptions.map((round) => (
            <button
              key={round}
              type="button"
              onClick={() => onRoundFilterToggle(round)}
              className={`px-3 py-1 rounded-full border transition ${
                round === matchRoundFilter
                  ? "border-white/60 text-white"
                  : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
              }`}
            >
              {round}
            </button>
          ))}
          {matchStatusOptions.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onStatusFilterToggle(status)}
              className={`px-3 py-1 rounded-full border transition ${
                status === matchStatusFilter
                  ? "border-white/60 text-white"
                  : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
              }`}
            >
              {status}
            </button>
          ))}
          <button
            type="button"
            onClick={onTeamFilterToggle}
            className={`px-3 py-1 rounded-full border transition ${
              matchTeamFilter
                ? "border-white/60 text-white"
                : "border-white/15 bg-white/5 text-white/60 hover:border-white/40"
            }`}
          >
            Team {matchTeamFilter ? ": Filtered" : ": Any"}
          </button>
          {hasMatchFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-3 py-1 rounded-full border border-white/30 text-white/80 hover:border-white/60 transition"
            >
              Clear filters
            </button>
          )}
        </div>

        <BracketDiagram />
      </section>
    );
}
