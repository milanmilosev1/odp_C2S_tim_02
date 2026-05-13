import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";

export function TopNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navFontStyle = { fontFamily: '"Space Grotesk", "Segoe UI", sans-serif' };

  // Proveravamo da li smo na bilo kojoj od "sub-stranica"
  const secondaryPages = ["/tournaments", "/games", "/teams"];
  const isSecondaryPage = secondaryPages.includes(location.pathname);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-[100] w-full border-b border-white/[0.05] bg-[#080b0f] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
        
        {/* LEVA STRANA: Logo i Pulsegrid */}
        <div className="flex items-center">
          <div 
            className="flex items-center gap-4 cursor-pointer" 
            onClick={() => navigate("/dashboard")}
          >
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

        {/* SREDINA: Navigacija (Prikazuje se samo na Dashboard-u) */}
        <div className="hidden lg:flex items-center gap-16">
          {!isSecondaryPage && [
            { to: "/tournaments", label: "TOURNAMENTS" },
            { to: "/games", label: "GAMES" },
            { to: "/teams", label: "TEAMS" }
          ].map((link) => (
            <button
              key={link.to}
              onClick={() => navigate(link.to)}
              style={navFontStyle}
              className="text-[13px] font-bold tracking-[0.25em] text-[#f2f0e4] opacity-40 hover:opacity-100 transition-all duration-300 bg-transparent border-none cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* DESNA STRANA: Korisnik i Akcije */}
        <div className="flex items-center gap-6">
          <div className="hidden sm:block mr-2">
            <span 
              style={navFontStyle}
              className="text-[14px] font-normal text-[#f2f0e4]/60 lowercase"
            >
              {user?.gamerTag?.toLowerCase()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Ako smo na bilo kojoj od ove tri stranice, prikaži Back dugme */}
            {isSecondaryPage && (
              <button
                onClick={() => navigate("/dashboard")}
                style={navFontStyle}
                className="px-6 py-2.5 rounded-full bg-white/[0.03] border border-white/[0.1] text-[#f2f0e4] text-[11px] font-extrabold hover:bg-white/[0.08] transition-all tracking-[0.1em] cursor-pointer outline-none"
              >
                BACK TO DASHBOARD
              </button>
            )}

            <button
              onClick={handleLogout}
              style={navFontStyle}
              className="px-8 py-2.5 rounded-full bg-[#f2f0e4] text-[#080b0f] text-[11px] font-extrabold hover:bg-white transition-all tracking-[0.1em] shadow-xl border-none outline-none cursor-pointer"
            >
              LOGOUT
            </button>
          </div>
        </div>

      </div>
    </nav>
  );
}