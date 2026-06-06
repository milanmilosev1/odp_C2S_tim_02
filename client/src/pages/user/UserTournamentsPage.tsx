// src/pages/user/UserTournamentsPage.tsx

import { useEffect, useMemo, useState } from "react";
import { TopNav } from "../../components/layout/TopNav";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { PastTournaments } from "../../components/user/tournaments/PastTournaments";
import { RegistrationPanel } from "../../components/user/tournaments/RegistrationPanel";
import { SectionHeader } from "../../components/user/tournaments/SectionHeader";
import { StatusBanner } from "../../components/user/tournaments/StatusBanner";
import { TournamentFilters } from "../../components/user/tournaments/TournamentFilters";
import { TournamentList } from "../../components/user/tournaments/TournamentList";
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

      const [tRes, teamsRes, gamesRes, watchlistRes] = await Promise.all([
        tournametsApi.getAll(),
        teamsApi.getMyTeams(),
        gamesApi.getAll(),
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

          {statusMessage && <StatusBanner message={statusMessage} />}

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <SectionHeader title="Available Tournaments" />

              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md flex-1">
                <TournamentFilters
                  games={games}
                  searchTerm={searchTerm}
                  filterGameId={filterGameId}
                  filterStatus={filterStatus}
                  filterFormat={filterFormat}
                  isFilterActive={isFilterActive}
                  onSearchTermChange={setSearchTerm}
                  onFilterGameIdChange={setFilterGameId}
                  onFilterStatusChange={setFilterStatus}
                  onFilterFormatChange={setFilterFormat}
                  onResetFilters={handleResetFilters}
                />

                <div className="grid gap-6">
                  <TournamentList
                    tournaments={filteredTournaments}
                    selectedTournamentId={selectedTournament?.id}
                    watchedTournamentIds={watchedTournamentIds}
                    watchlistActionId={watchlistActionId}
                    isLoading={isLoading}
                    getGameName={getGameName}
                    onTournamentSelect={handleTournamentSelect}
                    onToggleWatchlist={handleToggleWatchlist}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col space-y-6">
              <SectionHeader title="Registration Panel" />

              <RegistrationPanel
                selectedTournament={selectedTournament}
                selectedTeamId={selectedTeamId}
                myTeams={myTeams}
                selectedRosterIds={selectedRosterIds}
                substituteUserId={substituteUserId}
                rosterCount={rosterCount}
                maxRosterSize={maxRosterSize}
                teamMembers={teamMembers}
                isRegistering={isRegistering}
                isTeamDetailsLoading={isTeamDetailsLoading}
                isTeamAlreadyRegistered={isTeamAlreadyRegistered}
                isCorrectGameForTournament={isCorrectGameForTournament}
                isRegistrationOpen={isRegistrationOpen}
                isRosterReady={isRosterReady}
                rosterValidationMessage={rosterValidationMessage}
                getGameName={getGameName}
                formatDate={formatDate}
                getRegistrations={getRegistrations}
                onSelectedTeamIdChange={(value) => {
                  setSelectedTeamId(value);
                  setStatusMessage(undefined);
                }}
                onSubstituteUserIdChange={(value) => {
                  setSubstituteUserId(value);
                  setStatusMessage(undefined);
                }}
                onToggleRosterPlayer={toggleRosterPlayer}
                onRegister={handleRegister}
              />
            </div>
          </div>

          <div className="space-y-6">
            <SectionHeader title="Past Tournaments" />
            <PastTournaments
              tournaments={completedTournaments}
              getGameName={getGameName}
              formatDate={formatDate}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
