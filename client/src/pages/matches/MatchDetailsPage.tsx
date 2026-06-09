import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { matchApi } from "../../api_services/matches/MatchesAPIServices";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { TopNav } from "../../components/layout/TopNav";
import { Empty, ErrorBox, Spinner, StatusBadge, SuccessBox } from "../../components/ui/UI";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { Match, MatchPlayer } from "../../types/admin/types";
import type { TeamDetails, Tournament } from "../../types/landing/types";

type TeamSide = "team1" | "team2";

const statusVariant = (status?: string): string => {
  const normalizedStatus = status?.toLowerCase();
  if (normalizedStatus === "completed") return "completed";
  if (normalizedStatus === "ongoing") return "active";
  return "pending";
};

const formatDateTime = (value?: string): string => {
  if (!value) return "TBA";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "TBA" : date.toLocaleString();
};

const playerKey = (matchId: number, userId: number) => `${matchId}:${userId}`;

export default function MatchDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const matchId = Number(id);
  const [match, setMatch] = useState<Match>();
  const [tournament, setTournament] = useState<Tournament>();
  const [team1, setTeam1] = useState<TeamDetails>();
  const [team2, setTeam2] = useState<TeamDetails>();
  const [matchPlayers, setMatchPlayers] = useState<MatchPlayer[]>([]);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingRoster, setSavingRoster] = useState(false);
  const [savingNoteKey, setSavingNoteKey] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAdmin = user?.role === "admin";

  const loadMatchPlayers = async (nextMatchId: number) => {
    const response = await matchApi.getPlayersByMatchId(nextMatchId);
    if (!response.success) {
      setError(response.message || "Failed to load match players");
      return [];
    }

    const players = response.data ?? [];
    setMatchPlayers(players);
    setNotesDraft(
      players.reduce<Record<string, string>>((acc, player) => {
        acc[playerKey(player.matchId, player.userId)] = player.performanceNotes ?? "";
        return acc;
      }, {})
    );
    return players;
  };

  const loadDetails = async () => {
    if (!Number.isInteger(matchId) || matchId <= 0) {
      setError("Invalid match id.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const matchResponse = await matchApi.getMatchDetails(matchId);
      if (!matchResponse.success || !matchResponse.data) {
        setError(matchResponse.message || "Match not found.");
        return;
      }

      const nextMatch = matchResponse.data;
      setMatch(nextMatch);

      const [team1Response, team2Response, tournamentResponse] = await Promise.all([
        teamsApi.getById(String(nextMatch.team1Id)),
        teamsApi.getById(String(nextMatch.team2Id)),
        tournametsApi.getTournamnentDetails(Number(nextMatch.tournamentId)),
      ]);

      if (team1Response.success) setTeam1(team1Response.data);
      if (team2Response.success) setTeam2(team2Response.data);
      if (tournamentResponse.success) setTournament(tournamentResponse.data?.tournament);

      await loadMatchPlayers(nextMatch.id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDetails();
  }, [matchId]);

  const captainTeam = useMemo(() => {
    if (!user?.id || !team1 || !team2) return undefined;

    return [team1, team2].find((team) =>
      team.membersList?.some((member) =>
        Number(member.id) === Number(user.id) &&
        String(member.role ?? "").toLowerCase() === "captain"
      )
    );
  }, [team1, team2, user?.id]);

  const canManageCaptainTeam = !!captainTeam && !isAdmin && !!match;

  const playersByTeam = (teamId?: number | string) => {
    if (!teamId) return [];
    return matchPlayers.filter((player) => Number(player.teamId) === Number(teamId));
  };

  const getMemberName = (team: TeamDetails | undefined, userId: number) => {
    return team?.membersList?.find((member) => Number(member.id) === Number(userId))?.gamerTag ?? `Player #${userId}`;
  };

  const selectedCaptainIds = useMemo(() => {
    if (!captainTeam) return new Set<number>();
    return new Set(playersByTeam(captainTeam.id).map((player) => Number(player.userId)));
  }, [captainTeam, matchPlayers]);

  const toggleCaptainPlayer = async (userId: number, checked: boolean) => {
    if (!match || !captainTeam) return;

    setSavingRoster(true);
    setError("");
    setSuccess("");

    try {
      const response = checked
        ? await matchApi.addPlayerToMatch(match.id, userId, Number(captainTeam.id))
        : await matchApi.removePlayerFromMatch({
          matchId: match.id,
          userId,
          teamId: Number(captainTeam.id),
          performanceNotes: "",
        });

      if (!response.success) {
        setError(response.message || "Failed to update match roster");
        return;
      }

      await loadMatchPlayers(match.id);
      setSuccess("Match roster updated.");
    } finally {
      setSavingRoster(false);
    }
  };

  const savePerformanceNotes = async (player: MatchPlayer) => {
    const key = playerKey(player.matchId, player.userId);

    setSavingNoteKey(key);
    setError("");
    setSuccess("");

    try {
      const response = await matchApi.updatePerformanceNotes(
        player.userId,
        player.matchId,
        notesDraft[key] ?? ""
      );

      if (!response.success) {
        setError(response.message || "Failed to save performance notes");
        return;
      }

      await loadMatchPlayers(player.matchId);
      setSuccess("Performance notes saved.");
    } finally {
      setSavingNoteKey("");
    }
  };

  const renderTeamPlayers = (side: TeamSide, team?: TeamDetails) => {
    const teamPlayers = playersByTeam(team?.id);

    return (
      <section className="rounded-3xl border border-white/10 bg-white/4 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-blue-400">
              {side === "team1" ? "Team 1" : "Team 2"}
            </p>
            <h2 className="mt-1 truncate text-xl font-bold text-white">{team?.name ?? "Unknown team"}</h2>
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-white/35">
              {team?.tag ?? "TBD"}
            </p>
          </div>
          {team?.logo && <img src={team.logo} alt={team.name} className="h-12 w-12 rounded-2xl object-cover" />}
        </div>

        {teamPlayers.length > 0 ? (
          <div className="space-y-3">
            {teamPlayers.map((player) => {
              const key = playerKey(player.matchId, player.userId);
              const canEditNotes = canManageCaptainTeam && Number(player.teamId) === Number(captainTeam?.id);

              return (
                <div key={key} className="rounded-2xl border border-white/8 bg-black/20 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{getMemberName(team, player.userId)}</p>
                      <p className="mt-1 text-xs text-white/35">Player #{player.userId}</p>
                    </div>
                  </div>

                  {canEditNotes ? (
                    <div className="mt-4 space-y-2">
                      <textarea
                        value={notesDraft[key] ?? ""}
                        onChange={(event) => setNotesDraft((current) => ({ ...current, [key]: event.target.value }))}
                        className="min-h-24 w-full resize-y rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-blue-400/50"
                        placeholder="Performance notes"
                      />
                      <button
                        type="button"
                        onClick={() => savePerformanceNotes(player)}
                        disabled={savingNoteKey === key}
                        className="rounded-xl bg-blue-500 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-blue-400 disabled:opacity-50"
                      >
                        {savingNoteKey === key ? "Saving..." : "Save Notes"}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl border border-white/8 bg-white/4 px-3 py-2 text-sm text-white/55">
                      {player.performanceNotes || "No performance notes."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <Empty message="No players selected for this team yet." />
        )}
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4]">
      {!isAdmin && <TopNav />}

      <main className="mx-auto max-w-7xl px-6 py-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-8 rounded-full border border-white/15 px-4 py-2 text-sm text-white/60 transition hover:border-white/35 hover:text-white"
        >
          Back
        </button>

        {loading ? (
          <div className="flex min-h-96 items-center justify-center">
            <Spinner size={26} />
          </div>
        ) : error && !match ? (
          <ErrorBox message={error} />
        ) : match ? (
          <div className="space-y-8">
            <div className="rounded-[2rem] border border-white/10 bg-white/4 p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.28em] text-blue-400">
                    Match Details
                  </p>
                  <h1 className="mt-2 text-3xl font-black tracking-tight text-white">
                    {team1?.tag ?? `Team #${match.team1Id}`} vs {team2?.tag ?? `Team #${match.team2Id}`}
                  </h1>
                  <p className="mt-2 text-sm text-white/50">
                    {tournament?.name ?? `Tournament #${match.tournamentId}`} · Round {match.round}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={statusVariant(match.status)} />
                  <span className="rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-white">
                    {match.score || "No result"}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/30">Scheduled</p>
                  <p className="mt-1 text-sm font-semibold text-white/80">{formatDateTime(match.scheduledAt)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/30">Played</p>
                  <p className="mt-1 text-sm font-semibold text-white/80">{formatDateTime(match.playedAt)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/30">Winner</p>
                  <p className="mt-1 text-sm font-semibold text-white/80">
                    {match.winnerId ? (
                      Number(match.winnerId) === Number(match.team1Id) ? team1?.name ?? `Team #${match.team1Id}` : team2?.name ?? `Team #${match.team2Id}`
                    ) : "TBD"}
                  </p>
                </div>
              </div>
            </div>

            {error && <ErrorBox message={error} />}
            {success && <SuccessBox message={success} />}

            <div className="grid gap-5 lg:grid-cols-2">
              {renderTeamPlayers("team1", team1)}
              {renderTeamPlayers("team2", team2)}
            </div>

            {canManageCaptainTeam && (
              <section className="rounded-[2rem] border border-blue-400/20 bg-blue-400/8 p-6">
                <div className="mb-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.28em] text-blue-300">Captain Controls</p>
                  <h2 className="mt-2 text-xl font-bold text-white">Manage {captainTeam?.tag} match roster</h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(captainTeam.membersList ?? []).map((member) => {
                    const checked = selectedCaptainIds.has(Number(member.id));

                    return (
                      <label
                        key={member.id}
                        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition ${
                          checked
                            ? "border-blue-400/45 bg-blue-400/15 text-white"
                            : "border-white/10 bg-black/20 text-white/65"
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold">{member.gamerTag}</span>
                          <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-widest text-white/30">
                            {member.role || "Member"}
                          </span>
                        </span>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={savingRoster}
                          onChange={(event) => void toggleCaptainPlayer(member.id, event.target.checked)}
                          className="h-4 w-4 accent-blue-500"
                        />
                      </label>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
}
