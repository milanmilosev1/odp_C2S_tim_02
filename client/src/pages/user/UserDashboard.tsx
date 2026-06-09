import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StatCard, Empty, ErrorBox, Spinner } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { matchApi } from "../../api_services/matches/MatchesAPIServices";
import type { Team, TeamDetails, Tournament, TournamentDetails } from "../../types/landing/types";
import type { Match, MatchPlayer } from "../../types/admin/types";
import { TournamentDetailModal } from "../../components/user/tournaments/PastTournaments";
import type { Invitation } from "../../types/user/types";

type CaptainTournamentEntry = {
  tournament: Tournament;
  team: TeamDetails;
  nextMatch?: Match;
  matchPlayers: MatchPlayer[];
};

type RecentMatchEntry = {
  match: Match;
  tournament: Tournament;
  teamId: number;
  opponentId: number;
};

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsError, setTeamsError] = useState("");
  const [isTeamsLoading, setIsTeamsLoading] = useState(true);

  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [invitationsError, setInvitationsError] = useState("");
  const [isInvitationsLoading, setIsInvitationsLoading] = useState(true);

  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [isTournamentsLoading, setIsTournamentsLoading] = useState(true);
  const [watchedTournaments, setWatchedTournaments] = useState<Tournament[]>([]);
  const [isWatchedTournamentsLoading, setIsWatchedTournamentsLoading] = useState(true);
  const [watchedTournamentsError, setWatchedTournamentsError] = useState("");
  const [captainTournaments, setCaptainTournaments] = useState<CaptainTournamentEntry[]>([]);
  const [isCaptainTournamentsLoading, setIsCaptainTournamentsLoading] = useState(false);
  const [captainTournamentError, setCaptainTournamentError] = useState("");
  const [selectedCaptainTournament, setSelectedCaptainTournament] = useState<CaptainTournamentEntry>();
  const [selectedWatchedTournament, setSelectedWatchedTournament] = useState<Tournament>();
  const [selectedMatchPlayerIds, setSelectedMatchPlayerIds] = useState<number[]>([]);
  const [savingMatchRoster, setSavingMatchRoster] = useState(false);
  const [deregisteringKey, setDeregisteringKey] = useState("");
  const [recentMatches, setRecentMatches] = useState<RecentMatchEntry[]>([]);
  const [recentMatchTeamNames, setRecentMatchTeamNames] = useState<Record<number, string>>({});
  const [isRecentMatchesLoading, setIsRecentMatchesLoading] = useState(false);
  const [recentMatchesError, setRecentMatchesError] = useState("");

  const [selectedInvite, setSelectedInvite] = useState<Invitation>();

  const activeTournamentCount = tournaments.filter(t =>
    t.status === "ongoing" || t.status === "registration_open"
  ).length;

  const liveMatchCount = captainTournaments.filter(entry => entry.nextMatch).length;

  const normalizeStatus = (status?: string) => String(status ?? "").toLowerCase();

  const canDeregisterTournament = (tournament: Tournament) => {
    const status = normalizeStatus(tournament.status);
    return status === "upcoming" || status === "registration_open";
  };

  const formatDate = (value?: string) => {
    if (!value) return "TBA";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "TBA" : date.toLocaleDateString();
  };

  const formatDateTime = (value?: string) => {
    if (!value) return "TBA";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "TBA" : date.toLocaleString();
  };

  const getNextTeamMatch = (matches: Match[] = [], teamId: number) => {
    return matches
      .filter(match => (
        (Number(match.team1Id) === Number(teamId) || Number(match.team2Id) === Number(teamId)) &&
        normalizeStatus(match.status) !== "completed"
      ))
      .sort((a, b) => a.round - b.round || a.id - b.id)[0];
  };

  const tournamentHasTeamRegistration = (details: TournamentDetails, teamId: number) => {
    return (details.registrations ?? []).some(registration => Number(registration.teamId) === Number(teamId));
  };

  const fetchTeams = () => {
    setIsTeamsLoading(true);
    teamsApi.getMyTeams()
      .then(res => {
        if (res.success) setTeams(res.data ?? []);
        else setTeamsError(res.message || "Failed to load teams");
      })
      .catch(() => setTeamsError("Connection error"))
      .finally(() => setIsTeamsLoading(false));
  };

  const fetchInvitations = () => {
    setIsInvitationsLoading(true);
    teamsApi.getMyInvitations()
      .then(res => {
        if (res.success) setInvitations(res.data ?? []);
        else setInvitationsError(res.message || "Failed to load invitations");
      })
      .catch(() => setInvitationsError("Connection error"))
      .finally(() => setIsInvitationsLoading(false));
  };

  useEffect(() => {
    fetchTeams();
    fetchInvitations();
    tournametsApi.getAll()
      .then(res => {
        if (res.success) setTournaments(res.data ?? []);
      })
      .catch(() => {})
      .finally(() => setIsTournamentsLoading(false));

    // Fetch watched tournaments if user is authenticated
    if (user?.id) {
      setIsWatchedTournamentsLoading(true);
      tournametsApi.getWatchedTournaments(Number(user.id))
        .then(res => {
          if (res.success) setWatchedTournaments(res.data ?? []);
          else setWatchedTournamentsError(res.message || "Failed to load watched tournaments");
        })
        .catch(() => setWatchedTournamentsError("Connection error"))
        .finally(() => setIsWatchedTournamentsLoading(false));
    }
  }, [user?.id]);

  const loadCaptainTournamentControl = async (teamList: Team[], tournamentList: Tournament[]) => {
    setIsCaptainTournamentsLoading(true);
    setCaptainTournamentError("");

    try {
      const teamDetailsResponses = await Promise.all(
        teamList.map(team => teamsApi.getById(String(team.id)))
      );

      const captainTeams = teamDetailsResponses
        .filter(response => response.success && response.data)
        .map(response => response.data as TeamDetails)
        .filter(team => team.membersList?.some(member => (
          Number(member.id) === Number(user?.id) &&
          member.role?.toLowerCase() === "captain"
        )));

      if (captainTeams.length === 0) {
        setCaptainTournaments([]);
        return;
      }

      const manageableStatuses = new Set(["upcoming", "registration_open", "registration_closed", "ongoing"]);
      const candidateTournaments = tournamentList.filter(tournament => manageableStatuses.has(normalizeStatus(tournament.status)));
      const detailResponses = await Promise.all(
        candidateTournaments.map(tournament => tournametsApi.getTournamnentDetails(Number(tournament.id)))
      );
      const entries: CaptainTournamentEntry[] = [];

      for (const response of detailResponses) {
        if (!response.success || !response.data) continue;

        const details = response.data;
        const registeredCaptainTeam = captainTeams.find(team => tournamentHasTeamRegistration(details, Number(team.id)));
        if (!registeredCaptainTeam) continue;

        const nextMatch = getNextTeamMatch(details.matches ?? [], Number(registeredCaptainTeam.id));
        const playersResponse = nextMatch
          ? await matchApi.getPlayersByMatchId(nextMatch.id)
          : undefined;

        entries.push({
          tournament: details.tournament,
          team: registeredCaptainTeam,
          nextMatch,
          matchPlayers: playersResponse?.success ? playersResponse.data ?? [] : []
        });
      }

      setCaptainTournaments(entries);
    } catch {
      setCaptainTournamentError("Failed to load captain tournament controls.");
    } finally {
      setIsCaptainTournamentsLoading(false);
    }
  };

  useEffect(() => {
    if (isTeamsLoading || isTournamentsLoading) return;
    void loadCaptainTournamentControl(teams, tournaments);
  }, [isTeamsLoading, isTournamentsLoading, teams, tournaments, user?.id]);

  const loadRecentMatches = async (teamList: Team[], tournamentList: Tournament[]) => {
    setIsRecentMatchesLoading(true);
    setRecentMatchesError("");

    try {
      const userTeamIds = new Set(teamList.map(team => Number(team.id)));

      if (userTeamIds.size === 0) {
        setRecentMatches([]);
        setRecentMatchTeamNames({});
        return;
      }

      const detailResponses = await Promise.all(
        tournamentList.map(tournament => tournametsApi.getTournamnentDetails(Number(tournament.id)))
      );
      const entries: RecentMatchEntry[] = [];

      for (const response of detailResponses) {
        if (!response.success || !response.data) continue;

        const tournament = response.data.tournament;
        const matches = response.data.matches ?? [];

        for (const match of matches) {
          const status = normalizeStatus(match.status);
          if (status !== "completed") continue;

          const teamId = userTeamIds.has(Number(match.team1Id))
            ? Number(match.team1Id)
            : userTeamIds.has(Number(match.team2Id))
              ? Number(match.team2Id)
              : 0;

          if (!teamId) continue;

          entries.push({
            match,
            tournament,
            teamId,
            opponentId: Number(match.team1Id) === teamId ? Number(match.team2Id) : Number(match.team1Id)
          });
        }
      }

      entries.sort((left, right) => {
        const leftDate = new Date(left.match.playedAt || left.match.scheduledAt || left.match.createdAt).getTime();
        const rightDate = new Date(right.match.playedAt || right.match.scheduledAt || right.match.createdAt).getTime();
        return (Number.isNaN(rightDate) ? 0 : rightDate) - (Number.isNaN(leftDate) ? 0 : leftDate);
      });

      const visibleEntries = entries.slice(0, 6);
      const teamIdsToResolve = Array.from(new Set(
        visibleEntries.flatMap(entry => [entry.teamId, entry.opponentId])
      ));
      const teamDetails = await Promise.all(
        teamIdsToResolve.map(async (teamId) => {
          const response = await teamsApi.getById(String(teamId));
          return {
            teamId,
            name: response.success && response.data
              ? response.data.tag ? `[${response.data.tag}] ${response.data.name}` : response.data.name
              : `Team #${teamId}`
          };
        })
      );

      setRecentMatches(visibleEntries);
      setRecentMatchTeamNames(
        teamDetails.reduce<Record<number, string>>((acc, team) => {
          acc[team.teamId] = team.name;
          return acc;
        }, {})
      );
    } catch {
      setRecentMatchesError("Failed to load recent matches.");
    } finally {
      setIsRecentMatchesLoading(false);
    }
  };

  useEffect(() => {
    if (isTeamsLoading || isTournamentsLoading) return;
    void loadRecentMatches(teams, tournaments);
  }, [isTeamsLoading, isTournamentsLoading, teams, tournaments]);

  const handleRespondToInvite = async (teamId: number, accept: boolean) => {
    try {
      const res = await teamsApi.respondToInvite(teamId, accept);
      if (res.success) {
        setSelectedInvite(undefined);
        fetchInvitations();
        if (accept) {
          fetchTeams();
        }
      } else {
        setInvitationsError(res.message || "Failed to respond to invitation");
      }
    } catch {
      setInvitationsError("Unexpected error responding to invite");
    }
  };

  const openCaptainTournament = (entry: CaptainTournamentEntry) => {
    const teamMatchPlayers = entry.nextMatch
      ? entry.matchPlayers.filter(player => Number(player.teamId) === Number(entry.team.id))
      : [];

    setSelectedCaptainTournament(entry);
    setSelectedMatchPlayerIds(teamMatchPlayers.map(player => Number(player.userId)));
  };

  const toggleMatchPlayer = (playerId: number) => {
    setSelectedMatchPlayerIds(current => (
      current.includes(playerId)
        ? current.filter(id => id !== playerId)
        : [...current, playerId]
    ));
  };

  const refreshCaptainTournamentControl = async () => {
    await loadCaptainTournamentControl(teams, tournaments);
  };

  const handleSaveMatchRoster = async () => {
    if (!selectedCaptainTournament?.nextMatch) return;

    const { nextMatch, team, matchPlayers } = selectedCaptainTournament;
    const currentPlayerIds = matchPlayers
      .filter(player => Number(player.teamId) === Number(team.id))
      .map(player => Number(player.userId));
    const selectedIds = selectedMatchPlayerIds;
    const addIds = selectedIds.filter(id => !currentPlayerIds.includes(id));
    const removeIds = currentPlayerIds.filter(id => !selectedIds.includes(id));

    setSavingMatchRoster(true);
    setCaptainTournamentError("");

    try {
      for (const userId of addIds) {
        const response = await matchApi.addPlayerToMatch(nextMatch.id, userId, Number(team.id));
        if (!response.success) throw new Error(response.message || "Failed to add player");
      }

      for (const userId of removeIds) {
        const response = await matchApi.removePlayerFromMatch({
          matchId: nextMatch.id,
          userId,
          teamId: Number(team.id),
          performanceNotes: ""
        });
        if (!response.success) throw new Error(response.message || "Failed to remove player");
      }

      await refreshCaptainTournamentControl();
      setSelectedCaptainTournament(undefined);
    } catch (error) {
      setCaptainTournamentError(error instanceof Error ? error.message : "Failed to save match roster.");
    } finally {
      setSavingMatchRoster(false);
    }
  };

  const handleDeregisterTeam = async (entry: CaptainTournamentEntry) => {
    const key = `${entry.tournament.id}-${entry.team.id}`;
    setDeregisteringKey(key);
    setCaptainTournamentError("");

    try {
      const response = await tournametsApi.deregisterTeamFromTournament(
        Number(entry.tournament.id),
        Number(entry.team.id)
      );

      if (!response.success) {
        setCaptainTournamentError(response.message || "Failed to deregister team.");
        return;
      }

      setSelectedCaptainTournament(undefined);
      setTournaments(current => [...current]);
      await refreshCaptainTournamentControl();
    } finally {
      setDeregisteringKey("");
    }
  };

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk','Segoe_UI',sans-serif]">
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-1/3 -right-32 h-112 w-md rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.2),rgba(16,185,129,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-2/3 -left-32 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.2),rgba(234,179,8,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-125 w-150 rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.07),transparent_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-150 w-150 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.07),transparent_70%)] blur-[100px]" />

      <div className="relative z-10">
        <TopNav />

        <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">

          <div className="space-y-2 text-left">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase">
              Dashboard
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
              Welcome back,{' '}
              <span className="text-blue-400 italic">
                {user?.gamerTag?.toLowerCase() || 'player'}
              </span>
            </h1>
          </div>

          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <StatCard label="My Teams" value={teams.length} sub="active" />
              <StatCard label="Tournaments" value={isTournamentsLoading ? "..." : activeTournamentCount} sub="active" />
              <StatCard label="Live Matches" value={isCaptainTournamentsLoading ? "..." : liveMatchCount} sub="scheduled for you" />
              <StatCard label="Pending Invitations" value={isInvitationsLoading ? "..." : invitations.length} sub="action required" />
            </div>

            <div className="lg:col-span-4">
              <div className="h-full bg-white/2 border border-white/5 rounded-4xl p-8 backdrop-blur-md flex flex-col min-h-85">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  <h3 className="text-xs font-black tracking-[0.2em] uppercase text-white/80">Upcoming Matches</h3>
                </div>
                {isCaptainTournamentsLoading ? (
                  <div className="flex-1 flex items-center justify-center"><Spinner size={22} /></div>
                ) : captainTournaments.some(entry => entry.nextMatch) ? (
                  <div className="space-y-3">
                    {captainTournaments.filter(entry => entry.nextMatch).slice(0, 3).map(entry => (
                      <button
                        key={`${entry.tournament.id}-${entry.team.id}`}
                        onClick={() => openCaptainTournament(entry)}
                        className="w-full text-left rounded-2xl border border-white/5 bg-[#0d1117]/60 p-4 hover:border-blue-500/30 transition-all"
                      >
                        <p className="text-sm font-bold text-white truncate">{entry.tournament.name}</p>
                        <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-1">
                          [{entry.team.tag}] Round {entry.nextMatch?.round}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-2xl p-6 text-center">
                    <p className="text-[10px] text-[#f2f0e4]/20 font-bold tracking-widest uppercase italic">No matches scheduled</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-16 pt-8">

            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Captain Tournament Control</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                {captainTournamentError && (
                  <div className="mb-5">
                    <ErrorBox message={captainTournamentError} />
                  </div>
                )}
                {isCaptainTournamentsLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : captainTournaments.length === 0 ? (
                  <Empty message="No captain-managed tournaments found." />
                ) : (
                  <div className="grid lg:grid-cols-2 gap-4">
                    {captainTournaments.map(entry => {
                      const deregisterKey = `${entry.tournament.id}-${entry.team.id}`;
                      const canDeregister = canDeregisterTournament(entry.tournament);

                      return (
                        <div
                          key={deregisterKey}
                          className="rounded-2xl border border-white/5 bg-[#0d1117]/60 p-6 space-y-5"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="text-[10px] text-blue-400 font-bold tracking-widest uppercase">
                                [{entry.team.tag}] {entry.team.name}
                              </p>
                              <h3 className="mt-1 text-lg font-black uppercase tracking-tight text-white truncate">
                                {entry.tournament.name}
                              </h3>
                              <p className="mt-2 text-[10px] text-white/35 font-bold uppercase tracking-widest">
                                {entry.tournament.status} · Starts {formatDate(entry.tournament.startDate)}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white/45">
                              Captain
                            </span>
                          </div>

                          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                            <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mb-2">Next Match</p>
                            {entry.nextMatch ? (
                              <div className="flex items-center justify-between gap-4">
                                <div>
                                  <p className="text-sm font-bold text-white">Round {entry.nextMatch.round}</p>
                                  <p className="text-xs text-white/40 mt-1">{entry.nextMatch.status}</p>
                                </div>
                                <span className="text-xs font-bold text-emerald-400">
                                  {entry.matchPlayers.filter(player => Number(player.teamId) === Number(entry.team.id)).length} selected
                                </span>
                              </div>
                            ) : (
                              <p className="text-xs text-white/30 italic">No upcoming match for this team yet.</p>
                            )}
                          </div>

                          <div className="flex flex-col sm:flex-row gap-3">
                            <button
                              onClick={() => openCaptainTournament(entry)}
                              className="flex-1 rounded-xl bg-[#f2f0e4] px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[#080b0f] hover:bg-white transition-all"
                            >
                              Open Modal
                            </button>
                            <button
                              onClick={() => handleDeregisterTeam(entry)}
                              disabled={!canDeregister || deregisteringKey === deregisterKey}
                              className="flex-1 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                              title={canDeregister ? "Deregister team" : "Deregistration is only available before registration closes."}
                            >
                              {deregisteringKey === deregisterKey ? "Deregistering..." : "Deregister"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">My Teams</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                {isTeamsLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : teamsError ? (
                  <ErrorBox message={teamsError} />
                ) : teams.length === 0 ? (
                  <Empty message="No active teams found." />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {teams.map((team) => (
                      <div
                        key={team.id}
                        onClick={() => navigate(`/team/${team.id}`)}
                        className="group flex items-center justify-between p-6 rounded-2xl bg-[#0d1117]/50 border border-white/5 hover:border-[#f2f0e4]/20 transition-all cursor-pointer"
                      >
                        <div>
                          <p className="font-bold text-[#f2f0e4] tracking-tight group-hover:text-blue-400 transition-colors">{team.name}</p>
                          <p className="text-[10px] text-blue-400 font-bold tracking-widest uppercase mt-1">{team.tag}</p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-[#f2f0e4] group-hover:text-[#080b0f] transition-all">
                          <span className="text-xs">→</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-[#f2f0e4] uppercase italic">Pending Invitations</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                {isInvitationsLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : invitationsError ? (
                  <ErrorBox message={invitationsError} />
                ) : invitations.length === 0 ? (
                  <Empty message="No pending invitations." />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {invitations.map((inv) => (
                      <div
                        key={inv.id}
                        onClick={() => setSelectedInvite(inv)}
                        className="group relative cursor-pointer overflow-hidden rounded-2xl bg-[#080b0f]/50 border border-white/5 p-6 hover:border-blue-500/30 transition-all flex flex-col justify-between"
                      >
                        <h3 className="text-sm font-bold tracking-widest text-white mb-2">{inv.teamName} <span className="text-[#f2f0e4]/50">[{inv.teamTag}]</span></h3>
                        <p className="text-xs text-[#f2f0e4]/50">Click to respond to this invite</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Followed Tournaments</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                {isWatchedTournamentsLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : watchedTournamentsError ? (
                  <ErrorBox message={watchedTournamentsError} />
                ) : watchedTournaments.length === 0 ? (
                  <Empty message="You are not currently watching any tournaments." />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {watchedTournaments.map((tournament) => (
                      <div
                        key={tournament.id}
                        onClick={() => setSelectedWatchedTournament(tournament)}
                        className="group flex flex-col justify-between p-6 rounded-2xl bg-[#0d1117]/50 border border-white/5 hover:border-[#f2f0e4]/20 transition-all cursor-pointer"
                      >
                        <div>
                          <p className="font-bold text-[#f2f0e4] tracking-tight group-hover:text-blue-400 transition-colors">{tournament.name}</p>
                          <p className="text-[10px] text-blue-400 font-bold tracking-widest uppercase mt-1">{tournament.format}</p>
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                          <span className="text-[10px] text-white/50 uppercase">{tournament.status}</span>
                          <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-[#f2f0e4] group-hover:text-[#080b0f] transition-all">
                            <span className="text-xs">★</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Recent Matches</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-linear-to-r from-white/2 to-transparent border border-white/5 rounded-[2.5rem] p-8 lg:p-10 backdrop-blur-md">
                {isRecentMatchesLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : recentMatchesError ? (
                  <ErrorBox message={recentMatchesError} />
                ) : recentMatches.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-4">
                  <Empty message="No recent match history found." />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentMatches.map(({ match, tournament, teamId, opponentId }) => {
                      const won = Number(match.winnerId) === teamId;

                      return (
                        <button
                          key={match.id}
                          type="button"
                          onClick={() => navigate(`/matches/${match.id}`)}
                          className="w-full rounded-2xl border border-white/5 bg-[#0d1117]/50 p-5 text-left transition-all hover:border-blue-500/30 hover:bg-[#0d1117]/70"
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="min-w-0">
                              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-blue-400">
                                {tournament.name}
                              </p>
                              <h3 className="mt-2 truncate text-base font-bold text-white">
                                {recentMatchTeamNames[teamId] ?? `Team #${teamId}`} vs {recentMatchTeamNames[opponentId] ?? `Team #${opponentId}`}
                              </h3>
                              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-white/35">
                                Round {match.round} · {formatDateTime(match.playedAt || match.scheduledAt)}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-4 border-t border-white/5 pt-4 lg:border-0 lg:pt-0">
                              <span className={`rounded-lg px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                                won ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                              }`}>
                                {won ? "Win" : "Loss"}
                              </span>
                              <span className="min-w-16 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-center font-mono text-sm font-bold text-white">
                                {match.score || "-"}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

          </div>
        </div>
      </div>

      {selectedWatchedTournament && (
        <TournamentDetailModal
          tournament={selectedWatchedTournament}
          getGameName={(gameId) => gameId.toString()}
          formatDate={(v) => v ? new Date(v).toLocaleDateString() : "-"}
          onClose={() => setSelectedWatchedTournament(undefined)}
        />
      )}

      {selectedCaptainTournament && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0c0f16] border border-white/10 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 z-10 bg-[#0c0f16]/95 border-b border-white/10 px-8 py-6 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">
                  Tournament Control
                </p>
                <h3 className="mt-2 text-2xl font-black uppercase tracking-tight text-white truncate">
                  {selectedCaptainTournament.tournament.name}
                </h3>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-white/35">
                  [{selectedCaptainTournament.team.tag}] {selectedCaptainTournament.team.name}
                </p>
              </div>
              <button
                onClick={() => setSelectedCaptainTournament(undefined)}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white hover:border-white/25 transition-all"
              >
                Close
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold">Status</p>
                  <p className="mt-1 text-sm font-bold text-white/80">{selectedCaptainTournament.tournament.status}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold">Start</p>
                  <p className="mt-1 text-sm font-bold text-white/80">{formatDate(selectedCaptainTournament.tournament.startDate)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold">Format</p>
                  <p className="mt-1 text-sm font-bold text-white/80">{selectedCaptainTournament.tournament.format}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Next Match</p>
                    {selectedCaptainTournament.nextMatch ? (
                      <h4 className="mt-2 text-lg font-black uppercase tracking-tight text-white">
                        Round {selectedCaptainTournament.nextMatch.round}
                      </h4>
                    ) : (
                      <h4 className="mt-2 text-lg font-black uppercase tracking-tight text-white/40">
                        No match scheduled
                      </h4>
                    )}
                  </div>
                  {selectedCaptainTournament.nextMatch && (
                    <span className="rounded bg-emerald-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-400">
                      {selectedCaptainTournament.nextMatch.status}
                    </span>
                  )}
                </div>

                {selectedCaptainTournament.nextMatch ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                      <span className="text-sm font-bold text-white/80">Match roster</span>
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">
                        {selectedMatchPlayerIds.length} selected
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                      {(selectedCaptainTournament.team.membersList ?? []).map(member => {
                        const checked = selectedMatchPlayerIds.includes(member.id);

                        return (
                          <label
                            key={member.id}
                            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-all ${
                              checked
                                ? "border-blue-500/40 bg-blue-500/10 text-white"
                                : "border-white/5 bg-white/3 text-white/60 hover:border-white/15"
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-bold">{member.gamerTag}</span>
                              <span className="mt-0.5 block text-[9px] uppercase tracking-widest text-white/25 font-bold">
                                {member.role || "Member"}
                              </span>
                            </span>
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={savingMatchRoster}
                              onChange={() => toggleMatchPlayer(member.id)}
                              className="h-4 w-4 accent-blue-500"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                    <p className="text-sm text-white/30">Once the bracket creates your next match, the match roster will appear here.</p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 border-t border-white/10 pt-6">
                {selectedCaptainTournament.nextMatch && (
                  <button
                    onClick={() => navigate(`/matches/${selectedCaptainTournament.nextMatch?.id}`)}
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:bg-white/10 hover:text-white transition-all"
                  >
                    View Match Details
                  </button>
                )}
                <button
                  onClick={handleSaveMatchRoster}
                  disabled={!selectedCaptainTournament.nextMatch || savingMatchRoster}
                  className="flex-1 rounded-xl bg-blue-500 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white hover:bg-blue-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {savingMatchRoster ? "Saving..." : "Save Match Members"}
                </button>
                <button
                  onClick={() => handleDeregisterTeam(selectedCaptainTournament)}
                  disabled={
                    !canDeregisterTournament(selectedCaptainTournament.tournament) ||
                    deregisteringKey === `${selectedCaptainTournament.tournament.id}-${selectedCaptainTournament.team.id}`
                  }
                  className="flex-1 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  title={canDeregisterTournament(selectedCaptainTournament.tournament) ? "Deregister team" : "Deregistration is only available before registration closes."}
                >
                  {deregisteringKey ? "Deregistering..." : "Deregister Team"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0c0f16] border border-white/10 rounded-3xl p-8 max-w-sm w-full space-y-6">
            <h3 className="text-xl font-bold text-white tracking-widest uppercase italic">Team Invitation</h3>
            <p className="text-sm text-[#f2f0e4]/80">
              You have been invited to join the team <span className="font-bold text-white border-b border-blue-500/50 pb-0.5">{selectedInvite.teamName}</span> [{selectedInvite.teamTag}].
            </p>
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => handleRespondToInvite(selectedInvite.teamId, true)}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl text-xs font-bold tracking-widest transition-colors uppercase"
              >
                Accept
              </button>
              <button
                onClick={() => handleRespondToInvite(selectedInvite.teamId, false)}
                className="flex-1 bg-white/5 hover:bg-red-500 hover:text-white border border-white/5 text-[#f2f0e4] py-3 rounded-xl text-xs font-bold tracking-widest transition-colors uppercase"
              >
                Decline
              </button>
            </div>
            <button
              onClick={() => setSelectedInvite(undefined)}
              className="w-full mt-2 text-[10px] text-[#f2f0e4]/40 hover:text-white uppercase tracking-widest underline decoration-dashed decoration-white/20 underline-offset-4"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
