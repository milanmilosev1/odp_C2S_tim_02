import type { FeatureCard } from "../../types/landing/types";

type FeatureCardsProps = {
  cards: FeatureCard[];
};

export function FeatureCards({ cards }: FeatureCardsProps) {
  return (
    <section className="max-w-6xl mx-auto px-6 pb-16">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((feature) => (
          <div key={feature.title} className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_18px_50px_-40px_rgba(0,0,0,0.6)]">
            <p className="text-xs uppercase tracking-[0.28em] text-white/50">Module</p>
            <p className="text-lg font-semibold mt-2">{feature.title}</p>
            <p className="text-sm text-white/60 mt-2">{feature.description}</p>
            <button
              type="button"
              onClick={feature.onFilter}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-white/70 hover:border-white/40 hover:text-white/90 transition"
            >
              {feature.actionLabel}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
