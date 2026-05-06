type HeroSectionProps = {
  tournamentsCount: number;
  teamsCount: number;
  gamesCount: number;
};

export function HeroSection({ tournamentsCount, teamsCount, gamesCount }: HeroSectionProps) {
  return (
    <section className="max-w-6xl mx-auto px-6 pt-12 pb-16">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1 text-xs uppercase tracking-[0.28em] text-white/70">
            Esports tracking platform
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-tight">
            Orchestrate tournaments, teams, and match flow in one unified view.
          </h1>
          <p className="text-base md:text-lg text-white/70 max-w-xl">
            Pulsegrid brings games, brackets, and tournament operations into a single interface. Explore live schedules, see team profiles, and stay on top of every round.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#tournaments" className="inline-flex items-center rounded-full bg-[#f6f2e8] px-5 py-2 text-sm font-semibold text-[#0b0f14] hover:-translate-y-0.5 transition">
              View tournaments
            </a>
            <a href="#games" className="inline-flex items-center rounded-full border border-white/25 px-5 py-2 text-sm font-semibold text-white/90 hover:border-white/50 transition">
              Browse games
            </a>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Tournaments</p>
              <p className="text-lg font-semibold">{tournamentsCount}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Teams</p>
              <p className="text-lg font-semibold">{teamsCount}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Games</p>
              <p className="text-lg font-semibold">{gamesCount}</p>
            </div>
          </div>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.7)]">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-white/50">Snapshot</p>
              <p className="text-lg font-semibold">Operations overview</p>
            </div>
            <span className="text-xs text-white/45">Live feed</span>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#10151c] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Schedule</p>
              <p className="text-sm font-semibold">Next match slot</p>
              <p className="text-xs text-white/50">Awaiting teams</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#10151c] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Applications</p>
              <p className="text-sm font-semibold">Review queue</p>
              <p className="text-xs text-white/50">Synced from database</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#10151c] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.24em] text-white/50">Bracket</p>
              <p className="text-sm font-semibold">Round status</p>
              <p className="text-xs text-white/50">Waiting for results</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
