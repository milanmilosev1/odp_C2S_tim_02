import { useEffect, useState } from "react";
import { PageHeader, StatCard, Table, TableHead, Empty, ErrorBox, StatusBadge, Spinner } from "../../components/ui/UI";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { Team } from "../../types/landing/types";

type WatchlistItem = {
  id: string;
  name: string;
  game: string;
  status: string;
  latestResult?: string;
};

type MatchPreview = {
  id: string;
  tournament: string;
  round: string;
  opponent: string;
  status: string;
  scheduledAt: string;
};

type ApplicationItem = {
  id: string;
  tournament: string;
  status: string;
  submittedAt: string;
};

export default function UserDashboard() {
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsError, setTeamsError] = useState("");
  const [isTeamsLoading, setIsTeamsLoading] = useState(true);

  const watchlist: WatchlistItem[] = [];
  const upcomingMatches: MatchPreview[] = [];
  const applications: ApplicationItem[] = [];

  useEffect(() => {
    setIsTeamsLoading(true);
    setTeamsError("");
    teamsApi.getAll()
      .then(res => {
        if (res.success) setTeams(res.data ?? []);
        else setTeamsError(res.message || "Failed to load teams");
      })
      .catch(() => setTeamsError("Failed to load teams"))
      .finally(() => setIsTeamsLoading(false));
  }, []);

  return (
    <div>
      <PageHeader eyebrow="Player" title={`Welcome, ${user?.username ?? "Player"}`} />

      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <StatCard label="My Teams" value={teams.length} sub="captain or member" />
        <StatCard label="Watchlist" value={watchlist.length} sub="followed tournaments" />
        <StatCard label="Upcoming" value={upcomingMatches.length} sub="matches" />
        <StatCard label="Applications" value={applications.length} sub="tournaments" />
      </div>

      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
        <section className="bg-white/2 border border-white/6 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/30 font-mono">Teams</p>
              <h2 className="text-lg font-semibold text-white">My teams</h2>
            </div>
          </div>
          {teamsError && <ErrorBox message={teamsError} />}
          {isTeamsLoading ? (
            <div className="flex items-center justify-center py-10">
              <Spinner size={22} />
            </div>
          ) : teams.length === 0 ? (
            <Empty message="You are not in a team yet." />
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {teams.map((team) => (
                <div key={team.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">{team.name}</p>
                      <p className="text-xs text-white/40 uppercase tracking-[0.2em]">{team.tag}</p>
                    </div>
                    <div className="h-9 w-9 rounded-xl border border-white/15 bg-[#10151c] text-white/70 text-xs font-semibold flex items-center justify-center">
                      {team.tag}
                    </div>
                  </div>
                  <p className="text-xs text-white/40 mt-3">{team.members} members</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white/2 border border-white/6 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/30 font-mono">Matches</p>
              <h2 className="text-lg font-semibold text-white">Upcoming matches</h2>
            </div>
          </div>
          {upcomingMatches.length === 0 ? (
            <Empty message="No upcoming matches scheduled." />
          ) : (
            <Table>
              <TableHead columns={["Tournament", "Round", "Opponent", "Status", "Time"]} />
              <tbody>
                {upcomingMatches.map((match) => (
                  <tr key={match.id} className="border-t border-white/4 hover:bg-white/2 transition-colors">
                    <td className="px-5 py-3.5 text-white/80 text-sm">{match.tournament}</td>
                    <td className="px-5 py-3.5 text-white/40 text-sm">{match.round}</td>
                    <td className="px-5 py-3.5 text-white/70 text-sm">{match.opponent}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={match.status} /></td>
                    <td className="px-5 py-3.5 text-white/30 text-xs">{match.scheduledAt}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </section>
      </div>

      <section className="bg-white/2 border border-white/6 rounded-2xl p-5 mt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/30 font-mono">Watchlist</p>
            <h2 className="text-lg font-semibold text-white">Tournament watchlist</h2>
          </div>
        </div>
        {watchlist.length === 0 ? (
          <Empty message="Follow a tournament to see updates here." />
        ) : (
          <Table>
            <TableHead columns={["Tournament", "Game", "Status", "Latest result"]} />
            <tbody>
              {watchlist.map((item) => (
                <tr key={item.id} className="border-t border-white/4 hover:bg-white/2 transition-colors">
                  <td className="px-5 py-3.5 text-white/80 text-sm">{item.name}</td>
                  <td className="px-5 py-3.5 text-white/40 text-sm">{item.game}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                  <td className="px-5 py-3.5 text-white/30 text-xs">{item.latestResult ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>

      <section className="bg-white/2 border border-white/6 rounded-2xl p-5 mt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/30 font-mono">Applications</p>
            <h2 className="text-lg font-semibold text-white">Tournament applications</h2>
          </div>
        </div>
        {applications.length === 0 ? (
          <Empty message="No tournament applications yet." />
        ) : (
          <Table>
            <TableHead columns={["Tournament", "Status", "Submitted"]} />
            <tbody>
              {applications.map((app) => (
                <tr key={app.id} className="border-t border-white/4 hover:bg-white/2 transition-colors">
                  <td className="px-5 py-3.5 text-white/80 text-sm">{app.tournament}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
                  <td className="px-5 py-3.5 text-white/30 text-xs">{app.submittedAt}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>
    </div>
  );
}
