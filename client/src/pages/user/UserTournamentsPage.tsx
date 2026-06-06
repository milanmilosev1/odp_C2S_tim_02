// src/pages/user/UserTournamentsPage.tsx

import { useEffect, useMemo, useState } from "react";
import { TopNav } from "../../components/layout/TopNav";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type {
  Game,
  Registration,
  Team,
  TeamDetails,
  Tournament,
} from "../../types/landing/types";

type StatusMessage = {
  text: string;
  type: "success" | "error";
};

export default function UserTournamentsPage() {
  const { user } = useAuth();

  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [myTeams, setMyTeams] = useState<Team[]>([]);
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [watchedTournamentIds, setWatchedTournamentIds] = useState<number[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isTeamDetailsLoading, setIsTeamDetailsLoading] = useState(false);
  const [watchlistActionId, setWatchlistActionId] = useState<number | undefined>(undefined);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterGameId, setFilterGameId] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterFormat, setFilterFormat] = useState("all");

  const [selectedTournament, setSelectedTournament] = useState<Tournament | undefined>(undefined);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [selectedTeamDetails, setSelectedTeamDetails] = useState<TeamDetails | undefined>(undefined);
  const [selectedRosterIds, setSelectedRosterIds] = useState<number[]>([]);
  const [substituteUserId, setSubstituteUserId] = useState("");
  const [statusMessage, setStatusMessage] = useState<StatusMessage | undefined>(undefined);

  const normalizeValue = (value: string | number | undefined) =>
    String(value ?? "").trim().toLowerCase();

  const formatDate = (value?: string) => {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
  };

  const getRegistrations = (tournament: Tournament | undefined): Registration[] => {
    if (!tournament) return [];
    return tournament.registrations ?? [];
  };

  const getGameName = (gameId: number) => {
    const game = games.find((g) => String(g.id) === String(gameId));
    return game ? game.name : "Unknown Game";
  };

  // const getTeamName = (teamId: number) => {
  //   const team = allTeams.find((t) => Number(t.id) === Number(teamId));
  //   return team ? `[${team.tag}] ${team.name}` : `Team #${teamId}`;
  // };

  const loadData = async () => {
    try {
      setIsLoading(true);

      const watchlistPromise = user?.id
        ? tournametsApi.getWatchedTournaments(Number(user.id))
        : Promise.resolve({ success: true, data: [] as Tournament[] });

      const [tRes, teamsRes, gamesRes, allTeamsRes, watchlistRes] = await Promise.all([
        tournametsApi.getAll(),
        teamsApi.getMyTeams(),
        gamesApi.getAll(),
        teamsApi.getAll(),
        watchlistPromise,
      ]);

      if (tRes.success) {
        const fetchedTournaments = tRes.data ?? [];
        setTournaments(fetchedTournaments);

        if (selectedTournament) {
          const updatedSelected = fetchedTournaments.find(
            (tournament) => tournament.id === selectedTournament.id
          );
          if (updatedSelected) {
            setSelectedTournament(updatedSelected);
          }
        }
      }

      if (teamsRes.success) setMyTeams(teamsRes.data ?? []);
      if (allTeamsRes.success) setAllTeams(allTeamsRes.data ?? []);
      if (gamesRes.success) setGames(gamesRes.data ?? []);

      if (watchlistRes.success) {
        setWatchedTournamentIds(
          (watchlistRes.data ?? []).map((tournament) => Number(tournament.id))
        );
      }
    } catch {
      setStatusMessage({
        text: "ERROR: Failed to load tournaments.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  useEffect(() => {
    let isActive = true;

    const loadSelectedTeamDetails = async () => {
      if (!selectedTeamId) {
        setSelectedTeamDetails(undefined);
        setSelectedRosterIds([]);
        setSubstituteUserId("");
        return;
      }

      setIsTeamDetailsLoading(true);
      setSelectedTeamDetails(undefined);
      setSelectedRosterIds([]);
      setSubstituteUserId("");

      try {
        const response = await teamsApi.getById(selectedTeamId);

        if (isActive && response.success && response.data) {
          setSelectedTeamDetails(response.data);
        }
      } finally {
        if (isActive) {
          setIsTeamDetailsLoading(false);
        }
      }
    };

    loadSelectedTeamDetails();

    return () => {
      isActive = false;
    };
  }, [selectedTeamId]);

  const filteredTournaments = useMemo(() => {
    const visibleStatuses = new Set([
      "upcoming",
      "ongoing",
      "registration_open",
      "registration_closed",
    ]);

    return tournaments.filter((tournament) => {
      const status = normalizeValue(tournament.status);
      if (!visibleStatuses.has(status)) return false;

      const matchesSearch = tournament.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesGame =
        filterGameId === "all" || String(tournament.gameId) === filterGameId;

      const matchesStatus =
        filterStatus === "all" || status === normalizeValue(filterStatus);

      const matchesFormat =
        filterFormat === "all" ||
        normalizeValue(tournament.format) === normalizeValue(filterFormat);

      return matchesSearch && matchesGame && matchesStatus && matchesFormat;
    });
  }, [searchTerm, filterGameId, filterStatus, filterFormat, tournaments]);

  const completedTournaments = useMemo(() => {
    return tournaments
      .filter((tournament) => normalizeValue(tournament.status) === "completed")
      .sort((a, b) => {
        const aTime = new Date(a.startDate ?? a.createdAt ?? "").getTime();
        const bTime = new Date(b.startDate ?? b.createdAt ?? "").getTime();
        return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime);
      });
  }, [tournaments]);

  const selectedGame = useMemo(() => {
    if (!selectedTournament) return undefined;
    return games.find((game) => Number(game.id) === Number(selectedTournament.gameId));
  }, [selectedTournament, games]);

  const teamMembers = selectedTeamDetails?.membersList ?? [];
  const minRosterSize = selectedTournament?.minTeamSize ?? 1;
  const maxRosterSize = selectedGame?.maxTeamSize ?? teamMembers.length;
  const rosterCount = selectedRosterIds.length;

  const hasValidRosterSize =
    rosterCount >= minRosterSize && rosterCount <= maxRosterSize;

  const hasValidSubstitute =
    !substituteUserId || !selectedRosterIds.includes(Number(substituteUserId));

  const isRosterReady = Boolean(
    selectedTeamId &&
      selectedTeamDetails &&
      teamMembers.length > 0 &&
      hasValidRosterSize &&
      hasValidSubstitute
  );

  const isTeamAlreadyRegistered = useMemo(() => {
    if (!selectedTournament || !selectedTeamId) return false;

    return getRegistrations(selectedTournament).some(
      (registration) => String(registration.teamId) === String(selectedTeamId)
    );
  }, [selectedTournament, selectedTeamId]);

  const isCorrectGameForTournament = useMemo(() => {
    if (!selectedTournament || !selectedTeamId) return true;

    const activeTeam = myTeams.find((team) => String(team.id) === String(selectedTeamId));
    if (!activeTeam) return false;

    return String(activeTeam.gameId) === String(selectedTournament.gameId);
  }, [selectedTournament, selectedTeamId, myTeams]);

  const isRegistrationOpen = useMemo(() => {
    if (!selectedTournament) return false;

    const status = normalizeValue(selectedTournament.status);
    return status === "upcoming" || status === "registration_open";
  }, [selectedTournament]);

  const rosterValidationMessage = useMemo(() => {
    if (!selectedTeamId) return "";
    if (isTeamDetailsLoading) return "Loading team roster...";
    if (!selectedTeamDetails) return "Team roster could not be loaded.";
    if (teamMembers.length === 0) return "This team has no selectable members.";
    if (rosterCount < minRosterSize) return `Select at least ${minRosterSize} main roster players.`;
    if (rosterCount > maxRosterSize) return `Main roster can include at most ${maxRosterSize} players.`;
    if (!hasValidSubstitute) return "Substitute cannot also be in the main roster.";
    return "Roster ready for registration.";
  }, [
    selectedTeamId,
    isTeamDetailsLoading,
    selectedTeamDetails,
    teamMembers.length,
    rosterCount,
    minRosterSize,
    maxRosterSize,
    hasValidSubstitute,
  ]);

  const isFilterActive =
    searchTerm !== "" ||
    filterGameId !== "all" ||
    filterStatus !== "all" ||
    filterFormat !== "all";

  const selectStyle =
    "bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-[10px] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none cursor-pointer uppercase tracking-wider transition-all hover:border-white/20 w-full";

  const handleTournamentSelect = async (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setSelectedTeamId("");
    setSelectedTeamDetails(undefined);
    setSelectedRosterIds([]);
    setSubstituteUserId("");
    setStatusMessage(undefined);

    const response = await tournametsApi.getTournamnentDetails(Number(tournament.id));

    if (response.success && response.data) {
      setSelectedTournament({
        ...response.data.tournament,
        registrations: response.data.registrations ?? [],
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterGameId("all");
    setFilterStatus("all");
    setFilterFormat("all");
  };

  const toggleRosterPlayer = (playerId: number) => {
    setSelectedRosterIds((current) => {
      if (current.includes(playerId)) {
        return current.filter((id) => id !== playerId);
      }

      if (current.length >= maxRosterSize) {
        return current;
      }

      if (String(playerId) === substituteUserId) {
        setSubstituteUserId("");
      }

      return [...current, playerId];
    });

    setStatusMessage(undefined);
  };

  const handleToggleWatchlist = async (tournamentId: number) => {
    if (!user?.id) {
      setStatusMessage({
        text: "ERROR: You must be logged in to watch tournaments.",
        type: "error",
      });
      return;
    }

    const isWatched = watchedTournamentIds.includes(tournamentId);

    try {
      setWatchlistActionId(tournamentId);
      setStatusMessage(undefined);

      const response = isWatched
        ? await tournametsApi.removeTournamentFromWatchList(tournamentId, Number(user.id))
        : await tournametsApi.addTournamentToWatchList(tournamentId, Number(user.id));

      if (response.success) {
        setWatchedTournamentIds((current) =>
          isWatched
            ? current.filter((id) => id !== tournamentId)
            : [...current, tournamentId]
        );

        setStatusMessage({
          text: isWatched
            ? "Tournament removed from watchlist."
            : "Tournament added to watchlist.",
          type: "success",
        });
      } else {
        setStatusMessage({
          text: response.message || "ERROR: Watchlist action failed.",
          type: "error",
        });
      }
    } catch {
      setStatusMessage({
        text: "ERROR: Watchlist action failed.",
        type: "error",
      });
    } finally {
      setWatchlistActionId(undefined);
    }
  };

  const handleRegister = async () => {
    if (!selectedTeamId || !selectedTournament) return;

    setStatusMessage(undefined);

    if (isTeamAlreadyRegistered) {
      setStatusMessage({
        text: "ERROR: This team is already registered for this tournament.",
        type: "error",
      });
      return;
    }

    if (!isCorrectGameForTournament) {
      setStatusMessage({
        text: "ERROR: Selected team belongs to a different game.",
        type: "error",
      });
      return;
    }

    if (!isRosterReady) {
      setStatusMessage({
        text: `ERROR: ${rosterValidationMessage || "Select a valid tournament roster."}`,
        type: "error",
      });
      return;
    }

    try {
      setIsRegistering(true);

      const roster = substituteUserId
        ? {
            playerIds: selectedRosterIds,
            substituteUserId: Number(substituteUserId),
          }
        : {
            playerIds: selectedRosterIds,
          };

      const response = await tournametsApi.registerTeamToTournament(
        Number(selectedTournament.id),
        Number(selectedTeamId),
        roster
      );

      if (response.success) {
        setStatusMessage({
          text: `Success! Squad successfully registered for: ${selectedTournament.name}`,
          type: "success",
        });

        setSelectedTeamId("");
        setSelectedTeamDetails(undefined);
        setSelectedRosterIds([]);
        setSubstituteUserId("");

        await loadData();

        const detailsResponse = await tournametsApi.getTournamnentDetails(
          Number(selectedTournament.id)
        );

        if (detailsResponse.success && detailsResponse.data) {
          setSelectedTournament({
            ...detailsResponse.data.tournament,
            registrations: detailsResponse.data.registrations ?? [],
          });
        }
      } else {
        setStatusMessage({
          text: response.message || "Registration transaction failed.",
          type: "error",
        });
      }
    } catch {
      setStatusMessage({
        text: "Critical server error encountered during team deployment.",
        type: "error",
      });
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk',sans-serif]">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]"
      />

      <div className="relative z-10">
        <TopNav />

        <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
          <div className="space-y-2 text-left">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase">
              TOURNAMENTS
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
              Tournament <span className="text-blue-400 italic">registration</span>
            </h1>
          </div>

          {statusMessage && (
            <div
              className={`p-4 rounded-xl border text-center font-bold text-sm uppercase tracking-wide ${
                statusMessage.type === "success"
                  ? "bg-green-500/10 border-green-500/30 text-green-400"
                  : "bg-red-500/10 border-red-500/30 text-red-400"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">
                  Available Tournaments
                </h2>
                <div className="h-px flex-1 ml-8 bg-white/10" />
              </div>

              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md flex-1">
                <div className="space-y-4 mb-8">
                  <input
                    type="text"
                    placeholder="SEARCH TOURNAMENTS..."
                    className="w-full bg-[#0d1117]/50 border border-white/10 rounded-xl px-5 py-4 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] outline-none transition-all placeholder:text-white/10 focus:border-blue-500/30"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  <div className="flex flex-col sm:flex-row gap-3 items-center">
                    <div className="grid grid-cols-3 gap-3 flex-1 w-full">
                      <select
                        className={selectStyle}
                        value={filterGameId}
                        onChange={(e) => setFilterGameId(e.target.value)}
                      >
                        <option value="all">ALL GAMES</option>
                        {games.map((game) => (
                          <option key={game.id} value={game.id}>
                            {game.name.toUpperCase()}
                          </option>
                        ))}
                      </select>

                      <select
                        className={selectStyle}
                        value={filterFormat}
                        onChange={(e) => setFilterFormat(e.target.value)}
                      >
                        <option value="all">ALL FORMATS</option>
                        <option value="single_elimination">SINGLE ELIM</option>
                        <option value="double_elimination">DOUBLE ELIM</option>
                        <option value="round_robin">ROUND ROBIN</option>
                      </select>

                      <select
                        className={selectStyle}
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                      >
                        <option value="all">ALL STATUSES</option>
                        <option value="upcoming">UPCOMING</option>
                        <option value="registration_open">OPEN</option>
                        <option value="registration_closed">CLOSED</option>
                        <option value="ongoing">LIVE</option>
                      </select>
                    </div>

                    {isFilterActive && (
                      <button
                        onClick={handleResetFilters}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-wider hover:bg-red-500/20 hover:border-red-500/40 transition-all shrink-0 whitespace-nowrap"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-6">
                  {isLoading ? (
                    <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
                      Synchronizing...
                    </p>
                  ) : filteredTournaments.length === 0 ? (
                    <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
                      No tournaments found
                    </p>
                  ) : (
                    filteredTournaments.map((tournament) => {
                      const tournamentId = Number(tournament.id);
                      const isWatched = watchedTournamentIds.includes(tournamentId);
                      const isActionRunning = watchlistActionId === tournamentId;

                      return (
                        <div
                          key={tournament.id}
                          onClick={() => handleTournamentSelect(tournament)}
                          className={`p-6 rounded-2xl border transition-all cursor-pointer ${
                            selectedTournament?.id === tournament.id
                              ? "bg-blue-500/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                              : "bg-white/3 border-white/5 hover:border-white/20"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-4">
                            <div className="min-w-0">
                              <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
                                {getGameName(tournament.gameId)}
                              </p>
                              <h4 className="text-xl font-black uppercase tracking-tight">
                                {tournament.name}
                              </h4>
                              <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest mt-2">
                                {tournament.format
                                  ? String(tournament.format).replace("_", " ").toUpperCase()
                                  : ""}
                              </p>
                            </div>

                            <div className="text-right flex flex-col items-end gap-3 shrink-0">
                              <span
                                className={`px-3 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
                                  String(tournament.status).toLowerCase().includes("ongoing")
                                    ? "bg-amber-500/10 text-amber-400"
                                    : String(tournament.status).toLowerCase().includes("open")
                                    ? "bg-emerald-500/10 text-emerald-400"
                                    : "bg-white/5 text-white/40"
                                }`}
                              >
                                {String(tournament.status).toLowerCase().includes("ongoing")
                                  ? "LIVE"
                                  : String(tournament.status).replace("_", " ").toUpperCase()}
                              </span>

                              <p className="text-green-400 text-[11px] font-black tracking-wider">
                                {typeof tournament.prizePool === "number"
                                  ? `$${tournament.prizePool.toLocaleString()}`
                                  : tournament.prizePool}
                              </p>

                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  handleToggleWatchlist(tournamentId);
                                }}
                                disabled={isActionRunning}
                                className={`px-4 py-2 rounded-lg border text-[9px] font-black uppercase tracking-[0.2em] transition-all disabled:opacity-50 disabled:cursor-wait ${
                                  isWatched
                                    ? "bg-blue-500/20 border-blue-400/40 text-blue-300 hover:bg-blue-500/30"
                                    : "bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/30"
                                }`}
                              >
                                {isActionRunning ? "..." : isWatched ? "Watching" : "Watch"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">
                  Registration Panel
                </h2>
                <div className="h-px flex-1 ml-8 bg-white/10" />
              </div>

              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-10 backdrop-blur-md flex-1 flex flex-col min-h-112.5">
                {selectedTournament ? (
                  <div className="space-y-10 flex flex-col h-full">
                    <div className="flex-1">
                      <p className="text-blue-400 text-[10px] font-bold tracking-[0.2em] uppercase mb-2 italic">
                        Selected Mission
                      </p>

                      <h3 className="text-4xl font-black uppercase tracking-tighter leading-tight">
                        {selectedTournament.name}
                      </h3>

                      <div className="grid grid-cols-2 gap-3 mt-8">
                        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                          <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                            Game
                          </p>
                          <p className="text-white/70 text-sm font-bold mt-1">
                            {getGameName(selectedTournament.gameId)}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                          <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                            Start
                          </p>
                          <p className="text-white/70 text-sm font-bold mt-1">
                            {formatDate(selectedTournament.startDate)}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                          <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                            Deadline
                          </p>
                          <p className="text-white/70 text-sm font-bold mt-1">
                            {formatDate(selectedTournament.registrationDeadline)}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                          <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                            Registered
                          </p>
                          <p className="text-white/70 text-sm font-bold mt-1">
                            {getRegistrations(selectedTournament).length}
                          </p>
                        </div>
                      </div>

                      <div className="mt-8">
                        <label className="text-[10px] font-black text-[#f2f0e4]/20 uppercase tracking-[0.3em] block mb-3 ml-1">
                          Select Your Team
                        </label>

                        <select
                          className="w-full bg-[#080b0f] border border-white/10 rounded-xl px-6 py-5 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] focus:border-blue-400 outline-none appearance-none cursor-pointer disabled:opacity-50"
                          value={selectedTeamId}
                          onChange={(e) => {
                            setSelectedTeamId(e.target.value);
                            setStatusMessage(undefined);
                          }}
                          disabled={isRegistering}
                        >
                          <option value="">SELECT TEAM</option>
                          {myTeams.map((team) => (
                            <option key={team.id} value={team.id}>
                              [{team.tag}] {team.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {selectedTeamId && (
                        <div className="mt-8 space-y-6">
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <label className="text-[10px] font-black text-[#f2f0e4]/25 uppercase tracking-[0.3em]">
                                Main Roster
                              </label>
                              <span className="text-[9px] font-bold text-white/25 uppercase tracking-widest">
                                {rosterCount}/{maxRosterSize}
                              </span>
                            </div>

                            {isTeamDetailsLoading ? (
                              <p className="text-[10px] uppercase tracking-[0.3em] text-white/25">
                                Loading team roster...
                              </p>
                            ) : teamMembers.length === 0 ? (
                              <p className="text-[10px] uppercase tracking-[0.3em] text-red-400/70">
                                No selectable members
                              </p>
                            ) : (
                              <div className="grid gap-2 max-h-60 overflow-y-auto pr-1">
                                {teamMembers.map((member) => {
                                  const isChecked = selectedRosterIds.includes(member.id);
                                  const isDisabled =
                                    !isChecked && selectedRosterIds.length >= maxRosterSize;

                                  return (
                                    <label
                                      key={member.id}
                                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-all ${
                                        isChecked
                                          ? "border-blue-500/40 bg-blue-500/10 text-white"
                                          : "border-white/5 bg-white/3 text-white/60"
                                      } ${
                                        isDisabled
                                          ? "opacity-35 cursor-not-allowed"
                                          : "cursor-pointer hover:border-white/20"
                                      }`}
                                    >
                                      <span className="min-w-0">
                                        <span className="block text-sm font-bold truncate">
                                          {member.gamerTag}
                                        </span>
                                        <span className="block text-[9px] uppercase tracking-widest text-white/25 font-bold mt-0.5">
                                          {member.role || "Member"}
                                        </span>
                                      </span>

                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        disabled={isDisabled || isRegistering}
                                        onChange={() => toggleRosterPlayer(member.id)}
                                        className="h-4 w-4 accent-blue-500"
                                      />
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="text-[10px] font-black text-[#f2f0e4]/25 uppercase tracking-[0.3em] block mb-3">
                              Substitute
                            </label>

                            <select
                              className="w-full bg-[#080b0f] border border-white/10 rounded-xl px-4 py-3 text-[11px] tracking-[0.16em] font-bold text-[#f2f0e4] focus:border-blue-400 outline-none disabled:opacity-50"
                              value={substituteUserId}
                              disabled={
                                isRegistering ||
                                isTeamDetailsLoading ||
                                teamMembers.length === 0
                              }
                              onChange={(e) => {
                                setSubstituteUserId(e.target.value);
                                setStatusMessage(undefined);
                              }}
                            >
                              <option value="">NO SUBSTITUTE</option>
                              {teamMembers
                                .filter((member) => !selectedRosterIds.includes(member.id))
                                .map((member) => (
                                  <option key={member.id} value={member.id}>
                                    {member.gamerTag}
                                  </option>
                                ))}
                            </select>
                          </div>

                          <p
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              isRosterReady ? "text-emerald-400" : "text-white/35"
                            }`}
                          >
                            {rosterValidationMessage}
                          </p>
                        </div>
                      )}
                    </div>

                    <button
                      className="w-full bg-[#f2f0e4] text-[#080b0f] py-5 rounded-xl text-[11px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all duration-300 disabled:opacity-10 disabled:cursor-not-allowed"
                      disabled={
                        isRegistering ||
                        !selectedTeamId ||
                        isTeamAlreadyRegistered ||
                        !isCorrectGameForTournament ||
                        !isRegistrationOpen ||
                        !isRosterReady ||
                        isTeamDetailsLoading
                      }
                      onClick={handleRegister}
                    >
                      {isRegistering
                        ? "Processing..."
                        : isTeamAlreadyRegistered
                        ? "Already Registered"
                        : !isCorrectGameForTournament
                        ? "Invalid Game Roster"
                        : isRegistrationOpen
                        ? "Confirm Registration"
                        : "Registration Closed"}
                    </button>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20 italic">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em]">
                      Select a tournament from the list
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">
                Past Tournaments
              </h2>
              <div className="h-px flex-1 ml-8 bg-white/10" />
            </div>

            <div className="bg-white/2 border border-white/5 rounded-[2rem] p-6 backdrop-blur-md">
              {completedTournaments.length === 0 ? (
                <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
                  No completed tournaments yet
                </p>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {completedTournaments.map((tournament) => (
                    <div
                      key={tournament.id}
                      className="p-5 rounded-2xl border bg-white/3 border-white/5"
                    >
                      <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
                        {getGameName(tournament.gameId)}
                      </p>
                      <h4 className="text-lg font-black uppercase tracking-tight">
                        {tournament.name}
                      </h4>
                      <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-2">
                        {formatDate(tournament.startDate)}
                      </p>
                      <p className="text-green-400 text-[11px] font-black mt-3 tracking-wider">
                        {typeof tournament.prizePool === "number"
                          ? `$${tournament.prizePool.toLocaleString()}`
                          : tournament.prizePool}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}