// src/pages/user/UserTournamentsPage.tsx

import { useState, useMemo, useEffect } from "react";
import { TopNav } from "../../components/layout/TopNav";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { matchApi } from "../../api_services/matches/MatchesAPIServices";
import type { Tournament, Team, Game, Registration, TeamDetails } from "../../types/landing/types";
import type { Match, MatchPlayer } from "../../types/admin/types";

type PastTournamentDetails = {
  tournament: Tournament;
  matches: Match[];
};

type PastMatchDetails = {
  match: Match;
  players: MatchPlayer[];
  teamDetails: Record<number, TeamDetails>;
};

export default function UserTournamentsPage() {
  // --- DATA STATE ---
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [myTeams, setMyTeams] = useState<Team[]>([]);
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isPastDetailsLoading, setIsPastDetailsLoading] = useState(false);
  const [isPastMatchLoading, setIsPastMatchLoading] = useState(false);

  // --- FILTER STATE ---
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGameId, setFilterGameId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterFormat, setFilterFormat] = useState<string>("all");

  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [selectedPastTournament, setSelectedPastTournament] = useState<PastTournamentDetails | null>(null);
  const [selectedPastMatch, setSelectedPastMatch] = useState<PastMatchDetails | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [selectedTeamDetails, setSelectedTeamDetails] = useState<TeamDetails | null>(null);
  const [selectedRosterIds, setSelectedRosterIds] = useState<number[]>([]);
  const [substituteUserId, setSubstituteUserId] = useState<string>("");
  const [isTeamDetailsLoading, setIsTeamDetailsLoading] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // --- DATA FETCHING FUNCTION ---
  const loadData = async () => {
    try {
      setIsLoading(true);
      const [tRes, teamsRes, gamesRes, allTeamsRes] = await Promise.all([
        tournametsApi.getAll(),
        teamsApi.getMyTeams(),
        gamesApi.getAll(),
        teamsApi.getAll()
      ]);

      if (tRes.success) {
        const fetchedTournaments = tRes.data ?? [];
        setTournaments(fetchedTournaments);

        if (selectedTournament) {
          const updatedSelected = fetchedTournaments.find(t => t.id === selectedTournament.id);
          if (updatedSelected) setSelectedTournament(updatedSelected);
        }
      }
      if (teamsRes.success) setMyTeams(teamsRes.data ?? []);
      if (allTeamsRes.success) setAllTeams(allTeamsRes.data ?? []);
      if (gamesRes.success) setGames(gamesRes.data ?? []);
    } catch (error) {
      console.error("Error fetching grid data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  
  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadSelectedTeamDetails = async () => {
      if (!selectedTeamId) {
        setSelectedTeamDetails(null);
        setSelectedRosterIds([]);
        setSubstituteUserId("");
        return;
      }

      setIsTeamDetailsLoading(true);
      setSelectedTeamDetails(null);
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

  const getGameName = (gameId: number) => {
    const game = games.find(g => String(g.id) === String(gameId));
    return game ? game.name : "Unknown Game";
  };

  const getTeamName = (teamId: number) => {
    const team = allTeams.find(t => Number(t.id) === Number(teamId));
    return team ? `[${team.tag}] ${team.name}` : `Team #${teamId}`;
  };

  const formatDate = (value?: string) => {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
  };

  const normalizeValue = (value: string | number | undefined) => String(value ?? "").trim().toLowerCase();

  const getRegistrations = (tournament: Tournament | null): Registration[] => {
    if (!tournament) return [];
    return tournament.registrations ?? [];
  };

  const handleTournamentSelect = async (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setSelectedTeamId("");
    setSelectedTeamDetails(null);
    setSelectedRosterIds([]);
    setSubstituteUserId("");
    setStatusMessage(null);

    const response = await tournametsApi.getTournamnentDetails(Number(tournament.id));

    if (response.success && response.data) {
      setSelectedTournament({
        ...response.data.tournament,
        registrations: response.data.registrations ?? []
      });
    }
  };

  // --- FILTERING LOGIC ---
  const filteredTournaments = useMemo(() => {
    const visibleStatuses = new Set([
      "upcoming",
      "ongoing",
      "registration_open",
      "registration_closed"
    ]);

    return tournaments.filter(t => {
      const status = normalizeValue(t.status);
      if (!visibleStatuses.has(status)) return false;

      const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGame = filterGameId === "all" || String(t.gameId) === filterGameId;
      
      const matchesStatus = filterStatus === "all" ||
        status === normalizeValue(filterStatus);
        
      const matchesFormat = filterFormat === "all" ||
        normalizeValue(t.format) === normalizeValue(filterFormat);
      
      return matchesSearch && matchesGame && matchesStatus && matchesFormat;
    });
  }, [searchTerm, filterGameId, filterStatus, filterFormat, tournaments]);

  const completedTournaments = useMemo(() => {
    return tournaments
      .filter(t => normalizeValue(t.status) === "completed")
      .sort((a, b) => {
        const aTime = new Date(a.startDate ?? a.createdAt ?? "").getTime();
        const bTime = new Date(b.startDate ?? b.createdAt ?? "").getTime();
        return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime);
      });
  }, [tournaments]);

  const pastTournamentRounds = useMemo(() => {
    if (!selectedPastTournament) return {};

    return selectedPastTournament.matches.reduce<Record<number, Match[]>>((acc, match) => {
      (acc[match.round] = acc[match.round] ?? []).push(match);
      return acc;
    }, {});
  }, [selectedPastTournament]);

  const pastRoundNumbers = useMemo(() => {
    return Object.keys(pastTournamentRounds).map(Number).sort((a, b) => a - b);
  }, [pastTournamentRounds]);

  const pastWinnerName = useMemo(() => {
    if (!selectedPastTournament || selectedPastTournament.matches.length === 0) return "No winner recorded";

    const completedWithWinner = selectedPastTournament.matches
      .filter(match => match.winnerId > 0)
      .sort((a, b) => b.round - a.round || b.id - a.id);

    return completedWithWinner[0] ? getTeamName(completedWithWinner[0].winnerId) : "No winner recorded";
  }, [selectedPastTournament, allTeams]);

  // --- SQUAD REGISTRATION VALIDATIONS ---
  const isTeamAlreadyRegistered = useMemo(() => {
    if (!selectedTournament || !selectedTeamId) return false;
    
    return getRegistrations(selectedTournament).some((registration) => String(registration.teamId) === String(selectedTeamId));
  }, [selectedTournament, selectedTeamId]);

  const isCorrectGameForTournament = useMemo(() => {
    if (!selectedTournament || !selectedTeamId) return true;
    const activeTeam = myTeams.find(t => String(t.id) === String(selectedTeamId));
    if (!activeTeam) return false;

    return String(activeTeam.gameId) === String(selectedTournament.gameId);
  }, [selectedTournament, selectedTeamId, myTeams]);

  const isRegistrationOpen = useMemo(() => {
    if (!selectedTournament) return false;
    const status = normalizeValue(selectedTournament.status);
    return status === "upcoming" || status === "registration_open";
  }, [selectedTournament]);

  const selectedGame = useMemo(() => {
    if (!selectedTournament) return undefined;
    return games.find((game) => Number(game.id) === Number(selectedTournament.gameId));
  }, [selectedTournament, games]);

  const teamMembers = selectedTeamDetails?.membersList ?? [];
  const minRosterSize = selectedTournament?.minTeamSize ?? 1;
  const maxRosterSize = selectedGame?.maxTeamSize ?? teamMembers.length;
  const rosterCount = selectedRosterIds.length;
  const hasValidRosterSize = rosterCount >= minRosterSize && rosterCount <= maxRosterSize;
  const hasValidSubstitute = !substituteUserId || !selectedRosterIds.includes(Number(substituteUserId));
  const isRosterReady = Boolean(
    selectedTeamId &&
    selectedTeamDetails &&
    teamMembers.length > 0 &&
    hasValidRosterSize &&
    hasValidSubstitute
  );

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
    hasValidSubstitute
  ]);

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
    setStatusMessage(null);
  };

  
  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterGameId("all");
    setFilterStatus("all");
    setFilterFormat("all");
  };

  const isFilterActive = searchTerm !== "" || filterGameId !== "all" || filterStatus !== "all" || filterFormat !== "all";

  const handleRegister = async () => {
    if (!selectedTeamId || !selectedTournament) return;

    setStatusMessage(null);

    if (isTeamAlreadyRegistered) {
      setStatusMessage({
        text: "ERROR: This team is already registered for this tournament.",
        type: 'error'
      });
      return;
    }

    if (!isCorrectGameForTournament) {
      setStatusMessage({
        text: "ERROR: Roster discipline mismatch. Selected team belongs to a different game.",
        type: 'error'
      });
      return;
    }

    if (!isRosterReady) {
      setStatusMessage({
        text: `ERROR: ${rosterValidationMessage || "Select a valid tournament roster."}`,
        type: 'error'
      });
      return;
    }

    try {
      setIsRegistering(true);
      
      const response = await tournametsApi.registerTeamToTournament(
        Number(selectedTournament.id),
        Number(selectedTeamId),
        {
          playerIds: selectedRosterIds,
          substituteUserId: substituteUserId ? Number(substituteUserId) : null
        }
      );

      if (response.success) {
        setStatusMessage({ 
          text: `Success! Squad successfully registered for: ${selectedTournament.name}`, 
          type: 'success' 
        });
        setSelectedTeamId("");
        setSelectedTeamDetails(null);
        setSelectedRosterIds([]);
        setSubstituteUserId("");
        await loadData();

        const detailsResponse = await tournametsApi.getTournamnentDetails(Number(selectedTournament.id));
        if (detailsResponse.success && detailsResponse.data) {
          setSelectedTournament({
            ...detailsResponse.data.tournament,
            registrations: detailsResponse.data.registrations ?? []
          });
        }
      } else {
        setStatusMessage({ 
          text: response.message || "Registration transaction failed.", 
          type: 'error' 
        });
      }
    } catch (error) {
      console.error("Registration error:", error);
      setStatusMessage({ 
        text: "Critical server error encountered during team deployment.", 
        type: 'error' 
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handlePastTournamentSelect = async (tournament: Tournament) => {
    setIsPastDetailsLoading(true);
    setSelectedPastMatch(null);

    try {
      const response = await tournametsApi.getTournamnentDetails(Number(tournament.id));

      if (response.success && response.data) {
        setSelectedPastTournament({
          tournament: response.data.tournament,
          matches: response.data.matches ?? []
        });
      } else {
        setSelectedPastTournament({
          tournament,
          matches: []
        });
      }
    } finally {
      setIsPastDetailsLoading(false);
    }
  };

  const handlePastMatchSelect = async (match: Match) => {
    setIsPastMatchLoading(true);
    setSelectedPastMatch({
      match,
      players: [],
      teamDetails: {}
    });

    try {
      const [playersResponse, team1Response, team2Response] = await Promise.all([
        matchApi.getPlayersByMatchId(match.id),
        teamsApi.getById(String(match.team1Id)),
        teamsApi.getById(String(match.team2Id))
      ]);

      const teamDetails: Record<number, TeamDetails> = {};

      if (team1Response.success && team1Response.data) {
        teamDetails[match.team1Id] = team1Response.data;
      }

      if (team2Response.success && team2Response.data) {
        teamDetails[match.team2Id] = team2Response.data;
      }

      setSelectedPastMatch({
        match,
        players: playersResponse.success ? playersResponse.data ?? [] : [],
        teamDetails
      });
    } finally {
      setIsPastMatchLoading(false);
    }
  };

  const getMatchRoster = (match: Match, teamId: number) => {
    if (!selectedPastMatch || selectedPastMatch.match.id !== match.id) return [];

    return selectedPastMatch.players.filter((player) => Number(player.teamId) === Number(teamId));
  };

  const getMatchPlayerName = (teamId: number, userId: number) => {
    const member = selectedPastMatch?.teamDetails[teamId]?.membersList?.find(
      (teamMember) => Number(teamMember.id) === Number(userId)
    );

    return member?.gamerTag ?? `Player #${userId}`;
  };

  const selectStyle = "bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-[10px] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none cursor-pointer uppercase tracking-wider transition-all hover:border-white/20 w-full";

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk',sans-serif]">
      {/* Background Glow FX */}
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
      
      <div className="relative z-10">
        <TopNav />

        <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
          
          <div className="space-y-2 text-left">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase">TOURNAMENTS</p>
            <h1 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
              Tournament <span className="text-blue-400 italic">registration</span>
            </h1>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            
            {/* --- LEFT COLUMN: FILTERS & TOURNAMENT LIST --- */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Available Tournaments</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>

              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md flex-1">
                
                {/* Search & Select Filters */}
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
                      <select className={selectStyle} value={filterGameId} onChange={(e) => setFilterGameId(e.target.value)}>
                        <option value="all">ALL GAMES</option>
                        {games.map(game => (
                          <option key={game.id} value={game.id}>{game.name.toUpperCase()}</option>
                        ))}
                      </select>

                      <select className={selectStyle} value={filterFormat} onChange={(e) => setFilterFormat(e.target.value)}>
                        <option value="all">ALL FORMATS</option>
                        <option value="single_elimination">SINGLE ELIM</option>
                        <option value="double_elimination">DOUBLE ELIM</option>
                        <option value="round_robin">ROUND ROBIN</option>
                      </select>

                      <select className={selectStyle} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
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

                {/* Tournament Grid List */}
                <div className="grid gap-6">
                  {isLoading ? (
                    <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">Synchronizing...</p>
                  ) : filteredTournaments.length === 0 ? (
                    <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">No tournaments found</p>
                  ) : (
                    filteredTournaments.map((t) => (
                      <div 
                        key={t.id}
                        onClick={() => handleTournamentSelect(t)}
                        className={`p-6 rounded-2xl border transition-all cursor-pointer ${
                          selectedTournament?.id === t.id 
                          ? 'bg-blue-500/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]' 
                          : 'bg-white/3 border-white/5 hover:border-white/20'
                        }`}
                      >
                         <div className="flex justify-between items-start">
                           <div>
                             <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
                               {getGameName(t.gameId)}
                             </p>
                             <h4 className="text-xl font-black uppercase tracking-tight">{t.name}</h4>
                             <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest mt-2">
                               {t.format ? String(t.format).replace('_', ' ').toUpperCase() : ''}
                             </p>
                           </div>
                           <div className="text-right">
                             <span className={`px-3 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
                                String(t.status).toLowerCase().includes('ongoing')
                                  ? "bg-amber-500/10 text-amber-400" 
                                  : String(t.status).toLowerCase().includes('open')
                                  ? "bg-emerald-500/10 text-emerald-400" 
                                  : "bg-white/5 text-white/40"
                             }`}>
                                  {String(t.status).toLowerCase().includes('ongoing') ? "LIVE" : String(t.status).replace('_', ' ').toUpperCase()}
                             </span>
                             <p className="text-green-400 text-[11px] font-black mt-3 tracking-wider">
                               {typeof t.prizePool === 'number' ? `$${t.prizePool.toLocaleString()}` : t.prizePool}
                             </p>
                           </div>
                         </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* --- RIGHT COLUMN: REGISTRATION SIDE --- */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Registration Panel</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>

              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-10 backdrop-blur-md flex-1 flex flex-col min-h-112.5">
                {selectedTournament ? (
                  <div className="space-y-10 flex flex-col h-full">
                    <div className="flex-1">
                      <p className="text-blue-400 text-[10px] font-bold tracking-[0.2em] uppercase mb-2 italic">Selected Mission</p>
                      <h3 className="text-4xl font-black uppercase tracking-tighter leading-tight">{selectedTournament.name}</h3>

                      {/* --- INSTANT RADIAL NOTIFICATION OVERLAY --- */}
                      {statusMessage && (
                        <div className={`mt-6 p-4 rounded-xl border text-center font-bold text-sm uppercase tracking-wide ${
                          statusMessage.type === 'success' 
                            ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                            : 'bg-red-500/10 border-red-500/30 text-red-400'
                        }`}>
                          {statusMessage.text}
                        </div>
                      )}

                      <div className="mt-8">
                        <label className="text-[10px] font-black text-[#f2f0e4]/20 uppercase tracking-[0.3em] block mb-3 ml-1">
                          Select Your Team
                        </label>
                        <div className="relative">
                          <select 
                            className="w-full bg-[#080b0f] border border-white/10 rounded-xl px-6 py-5 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] focus:border-blue-400 outline-none appearance-none cursor-pointer disabled:opacity-50"
                            value={selectedTeamId}
                            onChange={(e) => {
                              setSelectedTeamId(e.target.value);
                              setStatusMessage(null); 
                            }}
                            disabled={isRegistering}
                          >
                            <option value="">CHOOSE TEAM...</option>
                            {myTeams.map(team => {
                              const isRegistered = getRegistrations(selectedTournament).some((registration) => String(registration.teamId) === String(team.id));
                              const isWrongGame = String(team.gameId) !== String(selectedTournament.gameId);

                              let prefix = `[${team.tag}]`;
                              if (isRegistered) {
                                prefix = `[ALREADY REGISTERED]`;
                              } else if (isWrongGame) {
                                prefix = `[WRONG GAME - ${getGameName(Number(team.gameId)).toUpperCase()}]`;
                              }

                              return (
                                <option 
                                  key={team.id} 
                                  value={team.id}
                                  disabled={isRegistered || isWrongGame}
                                  className="bg-[#080b0f] text-white disabled:text-white/20 font-mono py-2"
                                >
                                  {`${prefix} ${team.name}`}
                                </option>
                              );
                            })}
                          </select>
                          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-white/20 text-xs">
                            ▼
                          </div>
                        </div>
                      </div>

                      {selectedTeamId && (
                        <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-5 space-y-5">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="text-[10px] font-black text-[#f2f0e4]/25 uppercase tracking-[0.3em]">
                                Main Roster
                              </p>
                              <p className="text-[11px] text-white/40 font-bold uppercase tracking-wider mt-1">
                                Min {minRosterSize} / Max {maxRosterSize}
                              </p>
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${hasValidRosterSize ? "text-emerald-400" : "text-white/30"}`}>
                              {rosterCount}/{maxRosterSize}
                            </span>
                          </div>

                          {isTeamDetailsLoading ? (
                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/25 py-4">
                              Loading members...
                            </p>
                          ) : (
                            <div className="grid gap-2 max-h-56 overflow-y-auto pr-1">
                              {teamMembers.map((member) => {
                                const isChecked = selectedRosterIds.includes(member.id);
                                const isDisabled = !isChecked && selectedRosterIds.length >= maxRosterSize;

                                return (
                                  <label
                                    key={member.id}
                                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-all ${
                                      isChecked
                                        ? "border-blue-500/40 bg-blue-500/10 text-white"
                                        : "border-white/5 bg-white/3 text-white/60"
                                    } ${isDisabled ? "opacity-35 cursor-not-allowed" : "cursor-pointer hover:border-white/20"}`}
                                  >
                                    <span className="min-w-0">
                                      <span className="block text-sm font-bold truncate">{member.gamerTag}</span>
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

                          <div>
                            <label className="text-[10px] font-black text-[#f2f0e4]/25 uppercase tracking-[0.3em] block mb-3">
                              Substitute
                            </label>
                            <select
                              className="w-full bg-[#080b0f] border border-white/10 rounded-xl px-4 py-3 text-[11px] tracking-[0.16em] font-bold text-[#f2f0e4] focus:border-blue-400 outline-none disabled:opacity-50"
                              value={substituteUserId}
                              disabled={isRegistering || isTeamDetailsLoading || teamMembers.length === 0}
                              onChange={(e) => {
                                setSubstituteUserId(e.target.value);
                                setStatusMessage(null);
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

                          <p className={`text-[10px] font-bold uppercase tracking-wider ${isRosterReady ? "text-emerald-400" : "text-white/35"}`}>
                            {rosterValidationMessage}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* INTERACTION TRIGGER BUTTON WITH MATCH CHECK LOGIC */}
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
                        ? 'Processing...' 
                        : isTeamAlreadyRegistered 
                        ? 'Already Registered'
                        : !isCorrectGameForTournament
                        ? 'Invalid Game Roster'
                        : isRegistrationOpen
                        ? 'Confirm Registration' 
                        : 'Registration Closed'}
                    </button>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20 italic">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em]">Select a tournament from the list</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Past Tournaments</h2>
              <div className="h-px flex-1 ml-8 bg-white/10"></div>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 bg-white/2 border border-white/5 rounded-[2rem] p-6 backdrop-blur-md">
                {completedTournaments.length === 0 ? (
                  <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
                    No completed tournaments yet
                  </p>
                ) : (
                  <div className="space-y-3 max-h-125 overflow-y-auto pr-1">
                    {completedTournaments.map((tournament) => (
                      <button
                        key={tournament.id}
                        onClick={() => handlePastTournamentSelect(tournament)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all ${
                          selectedPastTournament?.tournament.id === tournament.id
                            ? "bg-emerald-500/10 border-emerald-500/40"
                            : "bg-white/3 border-white/5 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
                              {getGameName(tournament.gameId)}
                            </p>
                            <h4 className="text-lg font-black uppercase tracking-tight truncate">
                              {tournament.name}
                            </h4>
                            <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-2">
                              {formatDate(tournament.startDate)}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="px-3 py-1 rounded text-[9px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-400">
                              Completed
                            </span>
                            <p className="text-green-400 text-[11px] font-black mt-3 tracking-wider">
                              {typeof tournament.prizePool === "number" ? `$${tournament.prizePool.toLocaleString()}` : tournament.prizePool}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 bg-white/2 border border-white/5 rounded-[2rem] p-8 backdrop-blur-md min-h-125">
                {isPastDetailsLoading ? (
                  <div className="h-full min-h-80 flex items-center justify-center text-center opacity-20 italic">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em]">Loading tournament archive</p>
                  </div>
                ) : selectedPastTournament ? (
                  <div className="space-y-8">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                      <div>
                        <p className="text-blue-400 text-[10px] font-bold tracking-[0.2em] uppercase mb-2 italic">
                          {getGameName(selectedPastTournament.tournament.gameId)}
                        </p>
                        <h3 className="text-3xl font-black uppercase tracking-tighter leading-tight">
                          {selectedPastTournament.tournament.name}
                        </h3>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-right">
                        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                          <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">Prize</p>
                          <p className="text-green-400 text-sm font-black mt-1">
                            {typeof selectedPastTournament.tournament.prizePool === "number"
                              ? `$${selectedPastTournament.tournament.prizePool.toLocaleString()}`
                              : selectedPastTournament.tournament.prizePool}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                          <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">Winner</p>
                          <p className="text-emerald-400 text-sm font-black mt-1 truncate">{pastWinnerName}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                        <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">Registration Deadline</p>
                        <p className="text-white/70 text-sm font-bold mt-1">
                          {formatDate(selectedPastTournament.tournament.registrationDeadline)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                        <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">Start Date</p>
                        <p className="text-white/70 text-sm font-bold mt-1">
                          {formatDate(selectedPastTournament.tournament.startDate)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-black uppercase tracking-[0.25em] text-white/60">Bracket</h4>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-white/25">
                          {selectedPastTournament.matches.length} matches
                        </span>
                      </div>

                      {selectedPastTournament.matches.length === 0 ? (
                        <div className="border border-dashed border-white/10 rounded-xl py-12 text-center">
                          <p className="text-white/25 text-sm">No bracket was recorded for this tournament.</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto pb-2">
                          <div className="flex gap-5 min-w-max">
                            {pastRoundNumbers.map((round) => (
                              <div key={round} className="w-64 space-y-3">
                                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 text-center">
                                  Round {round}
                                </p>
                                {(pastTournamentRounds[round] ?? []).map((match) => (
                                  <button
                                    key={match.id}
                                    type="button"
                                    onClick={() => handlePastMatchSelect(match)}
                                    className="w-full text-left rounded-xl border border-white/10 bg-black/20 p-3 space-y-2 transition-all hover:border-blue-500/40 hover:bg-blue-500/10 focus:outline-none focus:border-blue-400"
                                  >
                                    <div className={`text-xs font-bold truncate ${match.winnerId === match.team1Id ? "text-emerald-400" : "text-white/60"}`}>
                                      {getTeamName(match.team1Id)}
                                    </div>
                                    <div className="text-center text-[10px] font-black text-white/30">
                                      {match.score || "vs"}
                                    </div>
                                    <div className={`text-xs font-bold truncate ${match.winnerId === match.team2Id ? "text-emerald-400" : "text-white/60"}`}>
                                      {getTeamName(match.team2Id)}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="h-full min-h-80 flex items-center justify-center text-center opacity-20 italic">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em]">Select a completed tournament</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedPastMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4 py-8">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0b0f14] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-6 border-b border-white/10 bg-[#0b0f14]/95 px-6 py-5 backdrop-blur">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">
                  Match Details
                </p>
                <h3 className="mt-2 text-2xl font-black uppercase tracking-tight text-[#f2f0e4]">
                  Round {selectedPastMatch.match.round}
                </h3>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-white/35">
                  {selectedPastMatch.match.score || "Final score unavailable"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPastMatch(null)}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white/60 transition-all hover:border-white/25 hover:text-white"
              >
                Close
              </button>
            </div>

            {isPastMatchLoading ? (
              <div className="px-6 py-16 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/25">
                  Loading match roster
                </p>
              </div>
            ) : (
              <div className="grid gap-5 p-6 md:grid-cols-2">
                {[selectedPastMatch.match.team1Id, selectedPastMatch.match.team2Id].map((teamId) => {
                  const roster = getMatchRoster(selectedPastMatch.match, teamId);
                  const isWinner = Number(selectedPastMatch.match.winnerId) === Number(teamId);

                  return (
                    <div
                      key={teamId}
                      className={`rounded-2xl border p-5 ${
                        isWinner
                          ? "border-emerald-500/35 bg-emerald-500/10"
                          : "border-white/10 bg-white/3"
                      }`}
                    >
                      <div className="mb-5 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/30">
                            {isWinner ? "Winner" : "Team"}
                          </p>
                          <h4 className={`mt-1 truncate text-lg font-black uppercase ${isWinner ? "text-emerald-400" : "text-white/80"}`}>
                            {getTeamName(teamId)}
                          </h4>
                        </div>
                        <span className="rounded bg-black/25 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-white/35">
                          {roster.length} players
                        </span>
                      </div>

                      {roster.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                          <p className="text-sm font-bold text-white/25">
                            No roster was recorded for this match.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {roster.map((player) => (
                            <div
                              key={`${player.matchId}-${player.teamId}-${player.userId}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 px-4 py-3"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-white/80">
                                  {getMatchPlayerName(teamId, player.userId)}
                                </p>
                                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-white/25">
                                  Player #{player.userId}
                                </p>
                              </div>
                              {player.performanceNotes && (
                                <span className="max-w-36 truncate text-[10px] font-bold text-white/35">
                                  {player.performanceNotes}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
