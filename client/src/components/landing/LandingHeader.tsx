import { Link, useNavigate } from "react-router-dom";
import pulsegridLogo from "../../assets/pulisegrid_logo_only.png"

type LandingHeaderProps = {
  isAuthenticated: boolean;
  dashboardPath: string;
};

export function LandingHeader({ isAuthenticated, dashboardPath }: LandingHeaderProps) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#080b0f]/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-24 flex items-center justify-between">
        <div 
          className="flex items-center gap-4 cursor-pointer" 
          onClick={() => navigate("/")}
        >
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden">
            <img
              src={pulsegridLogo}
              alt="PG"
              className="w-full h-full object-contain bg-transparent"
            />
          </div>
          <span className="text-[#f2f0e4] font-semibold text-2xl tracking-tight">
            Pulsegrid
          </span>
        </div>

        <div className="flex items-center gap-8">
          <nav className="hidden md:flex flex-1 justify-center items-center gap-12 text-[13px] font-bold tracking-[0.25em] text-[#f2f0e4] opacity-70">
            <button onClick={() => navigate("/all-tournaments")} className="hover:text-blue-400 hover:opacity-100 transition cursor-pointer">
              TOURNAMENTS
            </button>
            <button onClick={() => navigate("/all-games")} className="hover:text-blue-400 hover:opacity-100 transition cursor-pointer">
              GAMES
            </button>
            <button onClick={() => navigate("/all-teams")} className="hover:text-blue-400 hover:opacity-100 transition cursor-pointer">
              TEAMS
            </button>
          </nav>

          <div>
          {!isAuthenticated ? (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#f2f0e4] px-8 py-2.5 text-[11px] font-extrabold tracking-[0.1em] text-[#080b0f] shadow-xl hover:-translate-y-0.5 transition"
            >
              LOGIN / REGISTER
            </Link>
          ) : (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-8 py-2.5 text-[11px] font-extrabold tracking-[0.1em] text-[#f2f0e4] hover:border-white/40 transition"
            >
              GO TO DASHBOARD
            </Link>
          )}
          </div>
        </div>
      </div>
    </header>
  );
}
