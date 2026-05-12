import { Link } from "react-router-dom";

type LandingFooterProps = {
  isAuthenticated: boolean;
};

export function LandingFooter({ isAuthenticated }: LandingFooterProps) {
  return (
    <footer className="max-w-6xl mx-auto px-6 pb-10">
      <div className="rounded-[28px] border border-white/10 bg-gradient-to-r from-[#111823] via-[#0f131a] to-[#141c28] p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-white/50">Pulsegrid</p>
          <p className="text-lg font-semibold">Create teams, follow tournaments, and own the bracket.</p>
        </div>
        {!isAuthenticated && (
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-full bg-[#f6f2e8] px-6 py-2 text-sm font-semibold text-[#0b0f14] hover:-translate-y-0.5 transition"
          >
            Sign in to continue
          </Link>
        )}
      </div>
    </footer>
  );
}
