import { Link, useNavigate } from "react-router-dom";

type LandingHeaderProps = {
  isAuthenticated: boolean;
  dashboardPath: string;
};

export function LandingHeader({ isAuthenticated, dashboardPath }: LandingHeaderProps) {
  const navigate = useNavigate();
  return (
    <header className="max-w-6xl mx-auto px-6 pt-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#f6f2e8] text-[#0b0f14] flex items-center justify-center text-sm font-semibold tracking-tight">
          {/*TODO: Change this to a logo of the app*/}
          PG
        </div>
        <div>
          <p className="text-xl font-semibold tracking-tight">Pulsegrid</p>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <nav className="hidden md:flex items-center gap-6 text-s uppercase tracking-[0.28em] text-[#b4aa97]">
          <button onClick={() => navigate("/all-tournaments")} className="hover:text-[#f3eee3] transition cursor-pointer">
            TOURNAMENTS
          </button>
          <button onClick={() => navigate("/all-games")} className="hover:text-[#f3eee3] transition cursor-pointer">
            GAMES
          </button>
          <button onClick={() => navigate("/all-teams")} className="hover:text-[#f3eee3] transition cursor-pointer">
            TEAMS
          </button>
        </nav>

        <div>
        {!isAuthenticated ? (
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-full bg-[#f6f2e8] px-5 py-2 text-sm font-semibold text-[#0b0f14] shadow-[0_16px_40px_-24px_rgba(246,242,232,0.6)] hover:-translate-y-0.5 transition"
          >
            Login / Register
          </Link>
        ) : (
          <Link
            to={dashboardPath}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white/90 hover:border-white/40 transition"
          >
            Go to dashboard
          </Link>
        )}
        </div>
      </div>
    </header>
  );
}
