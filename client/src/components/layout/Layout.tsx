import { type ReactNode } from "react";
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from "../../hooks/auth/useAuthHook";

// TODO: Update nav items to match your routes and roles
const userNav = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/tournaments", label: "Tournaments" },
  { to: "/games", label: "Games"},
  { to: "/teams", label: "Teams"},
  { to: "/matches", label: "Your matches"}
];
const adminNav = [
  { to: "/admin",             label: "Dashboard",    },
  { to: "/admin/tournaments", label: "Tournaments",  },
  { to: "/admin/games",       label: "Games"        },
  { to: "/admin/teams",       label: "Teams"   },
  { to: "/admin/matches",     label: "Matches" },
  { to: "/admin/users",       label: "Users"   },
  { to: "/admin/health",      label: "DB Health" },
  { to: "/admin/audit",       label: "Audit Log" },
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = user?.role === "admin" ? adminNav : userNav;

  return (
    <div className="flex min-h-screen bg-[#080808]">
      <aside className="w-56 shrink-0 border-r border-white/5 flex flex-col bg-[#0d0d0d]">
        {/* Logo */}
        <div className="px-5 h-16 flex items-center border-b border-white/5 gap-3">
          <div className="w-7 h-7 rounded-lg bg-white/8 border border-white/12 flex items-center justify-center">
            <span className="text-white/50 text-xs">◈</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-white tracking-tight">PulseGrid</p>
            <p className="text-[10px] text-white/25 uppercase tracking-widest">{user?.role}</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end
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

        {/* User */}
        <div className="border-t border-white/5 px-4 py-4">
          <div className="flex items-center gap-3 mb-3 w-9/12 h-9/12 ">
              <div onClick={() => {navigate("/profile")}} className="cursor-pointer w-9 h-9 rounded-full bg-white/6 border border-white/10 flex items-center justify-center hover:bg-white/50 transition-colors">
                {/* TODO: Change to profile photo */}
                <span className="text-xs text-white/80 font-medium ">{user?.username?.[0]?.toUpperCase()}</span>
              </div>
              <div onClick={() => {navigate("/profile")}} className="min-w-0 ">
                <p className="hover:text-white/50 transition-colors cursor-pointer">{user?.username}</p>
              </div>
            </div>  
          <button onClick={() => { logout(); navigate("/login"); }}
            className="text-xs text-white/20 hover:text-white/50 transition-colors w-full text-left">
            Sign out →
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">{children}</div>
      </main>
    </div>
  );
}
