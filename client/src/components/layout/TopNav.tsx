import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";

export function TopNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navFontStyle = { fontFamily: '"Space Grotesk", "Segoe UI", sans-serif' };

  return (
    <nav className="sticky top-0 z-[100] w-full border-b border-white/[0.05] bg-[#080b0f] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
        
        {/* LEVA STRANA: Logo i Pulsegrid (Sada je DIV, nije LINK) */}
        <div className="flex items-center">
          <div className="flex items-center gap-4 cursor-default">
            <div className="w-12 h-12 rounded-2xl bg-[#f2f0e4] flex items-center justify-center shadow-lg">
              <span className="text-[#080b0f] font-bold text-base tracking-tighter">PG</span>
            </div>
            <span 
              style={navFontStyle}
              className="text-[#f2f0e4] font-semibold text-2xl tracking-tight"
            >
              Pulsegrid
            </span>
          </div>
        </div>

        {/* SREDINA: Navigacija */}
        <div className="hidden lg:flex items-center gap-16">
          {[
            { to: "/tournaments", label: "TOURNAMENTS" },
            { to: "/games", label: "GAMES" },
            { to: "/teams", label: "TEAMS" }
          ].map((link) => (
            <button
              key={link.to}
              onClick={() => navigate(link.to)}
              style={navFontStyle}
              className="text-[13px] font-bold tracking-[0.25em] text-[#f2f0e4] opacity-40 hover:opacity-100 transition-all duration-300"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* DESNA STRANA: Korisnik i Logout */}
        <div className="flex items-center gap-8">
          <div className="hidden sm:block">
            <span 
              style={navFontStyle}
              className="text-[14px] font-normal text-[#f2f0e4]/60 lowercase"
            >
              {user?.gamerTag?.toLowerCase()}
            </span>
          </div>

          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            style={navFontStyle}
            className="px-8 py-2.5 rounded-full bg-[#f2f0e4] text-[#080b0f] text-[12px] font-extrabold hover:bg-white transition-all tracking-[0.1em] shadow-xl border-none outline-none cursor-pointer"
          >
            LOGOUT
          </button>
        </div>

      </div>
    </nav>
  );
}