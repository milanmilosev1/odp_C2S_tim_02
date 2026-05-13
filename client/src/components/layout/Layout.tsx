import { type ReactNode } from "react";
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from "../../hooks/auth/useAuthHook";

const adminNav = [
  { to: "/admin",            label: "Dashboard" },
  { to: "/admin/tournaments", label: "Tournaments" },
  { to: "/admin/games",       label: "Games" },
  { to: "/admin/teams",       label: "Teams" },
  { to: "/admin/matches",     label: "Matches" },
  { to: "/admin/users",       label: "Users" },
  { to: "/admin/health",      label: "DB Health" },
  { to: "/admin/audit",       label: "Audit Log" },
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Ako je običan korisnik (User), izbacujemo sidebar potpuno
  if (user?.role === "user") {
    return (
      <div className="min-h-screen bg-[#080808]">
        <main className="w-full">
          {children}
        </main>
      </div>
    );
  }

  // Ako je Admin (ili bilo ko drugi ko nije "user"), renderujemo originalni sidebar
  return (
    <div className="flex min-h-screen bg-[#080808]">
      <aside className="w-56 shrink-0 border-r border-white/5 flex flex-col bg-[#0d0d0d]">
        {/* Logo Sekcija */}
        <div className="px-5 h-16 flex items-center border-b border-white/5 gap-3">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">A</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-white tracking-tight">PulseAdmin</p>
            <p className="text-[10px] text-blue-400 uppercase tracking-widest font-mono">Control Panel</p>
          </div>
        </div>

        {/* Navigacija za Admina */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5">
          {adminNav.map((item) => (
            <NavLink 
              key={item.to} 
              to={item.to} 
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? "bg-white/8 text-white border border-white/12"
                    : "text-white/35 hover:text-white/70 hover:bg-white/4 border border-transparent"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Korisnik i Logout */}
        <div className="border-t border-white/5 px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
              <span className="text-xs text-blue-400 font-bold">{user?.gamerTag?.[0]?.toUpperCase()}</span>
            </div>
            <p className="text-sm text-white truncate">{user?.gamerTag}</p>
          </div>
          <button 
            onClick={() => { logout(); navigate("/login"); }}
            className="text-[10px] uppercase tracking-widest text-white/20 hover:text-red-400 transition-colors w-full text-left font-bold"
          >
            Sign out →
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}