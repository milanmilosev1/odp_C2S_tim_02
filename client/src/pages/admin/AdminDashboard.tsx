import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import type { UserDto } from "../../models/user/UserTypes";
import type { Team, Tournament, Game } from "../../types/landing/types";
import { Spinner, Empty, StatCard, StatusBadge } from "../../components/ui/UI";

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState<UserDto[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingTournamentId, setDeletingTournamentId] = useState<string>("");
  const [dashboardMessage, setDashboardMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    Promise.allSettled([
      usersApi.getAll().then(r => { if (r.success) setUsers(r.data ?? []); }),
      teamsApi.getAll().then(r => { if (r.success) setTeams(r.data ?? []); }),
      tournametsApi.getAll().then(r => { if (r.success) setTournaments(r.data ?? []); }),
      gamesApi.getAll().then(r => { if (r.success) setGames(r.data ?? []); }),
    ]).finally(() => setLoading(false));
  }, []);

  const activeTournaments = tournaments.filter(t => t.status === "ongoing" || t.status === "registration_open");
  const recentTournaments = [...tournaments].slice(0, 5);
  const recentUsers = [...users].slice(0, 5);

  const handleDeleteTournament = async (tournament: Tournament) => {
    const confirmed = window.confirm(
      `Delete ${tournament.name}? This will remove its matches, bracket, registrations, and watchlist entries.`
    );

    if (!confirmed) return;

    try {
      setDashboardMessage(null);
      setDeletingTournamentId(String(tournament.id));

      const response = await tournametsApi.deleteTournament(Number(tournament.id));

      if (response.success) {
        setTournaments((current) => current.filter((item) => String(item.id) !== String(tournament.id)));
        setDashboardMessage({ type: "success", text: "Tournament deleted successfully." });
      } else {
        setDashboardMessage({ type: "error", text: response.message || "Failed to delete tournament." });
      }
    } catch {
      setDashboardMessage({ type: "error", text: "Failed to delete tournament." });
    } finally {
      setDeletingTournamentId("");
      setTimeout(() => setDashboardMessage(null), 3000);
    }
  };

  return (
    <div className="space-y-10 font-['Space_Grotesk','Segoe_UI',sans-serif]">

      {/* Page Header */}
      <div className="space-y-1">
        <p className="text-[11px] font-bold tracking-[0.2em] text-white/30 uppercase font-mono">Admin</p>
        <div className="flex items-end justify-between">
          <h1 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
            Control Panel,{" "}
            <span className="text-blue-400 italic">
              {((user as { gamerTag?: string })?.gamerTag?.toLowerCase() || "admin")}
            </span>
          </h1>
          <span className="text-xs text-white/20 font-mono">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size={28} />
        </div>
      ) : (
        <>
          {dashboardMessage && (
            <div className={`rounded-xl border px-4 py-3 text-sm ${
              dashboardMessage.type === "success"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/20 bg-red-500/10 text-red-300"
            }`}>
              {dashboardMessage.text}
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Users"
              value={users.length}
              sub="registered accounts"
              color="#60a5fa"
            />
            <StatCard
              label="Total Teams"
              value={teams.length}
              sub="created"
            />
            <StatCard
              label="Tournaments"
              value={tournaments.length}
              sub={`${activeTournaments.length} active`}
              color="#34d399"
            />
            <StatCard
              label="Games"
              value={games.length}
              sub="in catalogue"
              color="#f59e0b"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { to: "/admin/users",       label: "Users",       icon: "👤", desc: "Manage accounts" },
              { to: "/admin/tournaments", label: "Tournaments",  icon: "🏆", desc: "Create & manage" },
              { to: "/admin/teams",       label: "Teams",        icon: "🛡️", desc: "View all teams" },
              { to: "/admin/matches",     label: "Matches",      icon: "⚔️", desc: "Match history" },
              { to: "/admin/games",       label: "Games",        icon: "🎮", desc: "Game catalogue" },
              { to: "/admin/health",      label: "DB Health",    icon: "🔧", desc: "Node status" },
              { to: "/admin/audit",       label: "Audit Log",    icon: "📋", desc: "System activity" },
            ].map((item) => (
              <button
                key={item.to}
                onClick={() => navigate(item.to)}
                className="group text-left p-4 rounded-2xl bg-white/2 border border-white/6 hover:border-white/15 hover:bg-white/5 transition-all cursor-pointer"
              >
                <span className="text-2xl block mb-2">{item.icon}</span>
                <p className="text-sm font-semibold text-white/80 group-hover:text-white transition-colors">{item.label}</p>
                <p className="text-[11px] text-white/30 mt-0.5">{item.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-8">

            <section className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-black tracking-[0.2em] uppercase text-white/70">Recent Tournaments</h2>
                <button
                  onClick={() => navigate("/admin/tournaments")}
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-bold tracking-widest uppercase transition-colors"
                >
                  View All →
                </button>
              </div>

              <div className="bg-white/2 border border-white/6 rounded-2xl overflow-hidden">
                {recentTournaments.length === 0 ? (
                  <Empty message="No tournaments yet" />
                ) : (
                  <div className="divide-y divide-white/5">
                    {recentTournaments.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-white/3 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white/80">{t.name}</p>
                          <p className="text-[11px] text-white/30 font-mono mt-0.5">{t.format}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <StatusBadge status={t.status?.toString().toLowerCase()} />
                          <button
                            onClick={() => handleDeleteTournament(t)}
                            disabled={deletingTournamentId === String(t.id)}
                            className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-40"
                          >
                            {deletingTournamentId === String(t.id) ? "..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-black tracking-[0.2em] uppercase text-white/70">Recent Users</h2>
                <button
                  onClick={() => navigate("/admin/users")}
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-bold tracking-widest uppercase transition-colors"
                >
                  View All →
                </button>
              </div>

              <div className="bg-white/2 border border-white/6 rounded-2xl overflow-hidden">
                {recentUsers.length === 0 ? (
                  <Empty message="No users yet" />
                ) : (
                  <div className="divide-y divide-white/5">
                    {recentUsers.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/3 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-blue-600/15 border border-blue-500/20 flex items-center justify-center shrink-0">
                          <span className="text-xs text-blue-400 font-bold">
                            {(u as { gamerTag?: string })?.gamerTag?.[0]?.toUpperCase() ?? "?"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white/80 truncate">{(u as { gamerTag?: string })?.gamerTag}</p>
                          <p className="text-[11px] text-white/30 truncate">{u.email}</p>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-1 rounded-lg font-medium border ${
                            u.role === "admin"
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              : "bg-white/5 text-white/40 border-white/10"
                          }`}
                        >
                          {u.role}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

          </div>

          {games.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-4 px-1">
                <h2 className="text-sm font-black tracking-[0.2em] uppercase text-white/70">Game Catalogue</h2>
                <div className="h-px flex-1 bg-white/8" />
                <button
                  onClick={() => navigate("/admin/games")}
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-bold tracking-widest uppercase transition-colors"
                >
                  View All →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {games.slice(0, 6).map((g) => (
                  <div
                    key={g.id}
                    className="group p-4 rounded-xl bg-white/2 border border-white/6 hover:border-white/12 hover:bg-white/4 transition-all"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-600/15 flex items-center justify-center mb-3">
                      <span className="text-sm font-bold text-blue-400">{g.name?.[0]}</span>
                    </div>
                    <p className="text-xs font-bold text-white/80 truncate">{g.name}</p>
                    <p className="text-[10px] text-white/30 mt-0.5">{g.genre}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
