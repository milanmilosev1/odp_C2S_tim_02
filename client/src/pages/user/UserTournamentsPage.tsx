// src/pages/user/UserTournamentsPage.tsx

import { useState, useMemo, useEffect } from "react";
import { TopNav } from "../../components/layout/TopNav";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import type { Tournament, Team, Game, Registration } from "../../types/landing/types";

export default function UserTournamentsPage() {
  // --- DATA STATE ---
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [myTeams, setMyTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);

  // --- FILTER STATE ---
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGameId, setFilterGameId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterFormat, setFilterFormat] = useState<string>("all");

  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");

  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // --- DATA FETCHING FUNCTION ---
  const loadData = async () => {
    try {
      setIsLoading(true);
      const [tRes, teamsRes, gamesRes] = await Promise.all([
        tournametsApi.getAll(),
        teamsApi.getMyTeams(),
        gamesApi.getAll()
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

  const getGameName = (gameId: number) => {
    const game = games.find(g => String(g.id) === String(gameId));
    return game ? game.name : "Unknown Game";
  };

  const normalizeValue = (value: string | number | undefined) => String(value ?? "").trim().toLowerCase();

  const getRegistrations = (tournament: Tournament | null): Registration[] => {
    if (!tournament) return [];
    return tournament.registrations ?? [];
  };

  const handleTournamentSelect = async (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setSelectedTeamId("");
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
    return tournaments.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGame = filterGameId === "all" || String(t.gameId) === filterGameId;
      
      const matchesStatus = filterStatus === "all" ||
        normalizeValue(t.status) === normalizeValue(filterStatus);
        
      const matchesFormat = filterFormat === "all" ||
        normalizeValue(t.format) === normalizeValue(filterFormat);
      
      return matchesSearch && matchesGame && matchesStatus && matchesFormat;
    });
  }, [searchTerm, filterGameId, filterStatus, filterFormat, tournaments]);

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

    try {
      setIsRegistering(true);
      
      const response = await tournametsApi.registerTeamToTournament(
        Number(selectedTournament.id),
        Number(selectedTeamId)
      );

      if (response.success) {
        setStatusMessage({ 
          text: `Success! Squad successfully registered for: ${selectedTournament.name}`, 
          type: 'success' 
        });
        setSelectedTeamId(""); 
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
                        <option value="registration_open">OPEN</option>
                        <option value="ongoing">LIVE</option>
                        <option value="completed">COMPLETED</option>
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
                    </div>

                    {/* INTERACTION TRIGGER BUTTON WITH MATCH CHECK LOGIC */}
                    <button 
                      className="w-full bg-[#f2f0e4] text-[#080b0f] py-5 rounded-xl text-[11px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all duration-300 disabled:opacity-10 disabled:cursor-not-allowed"
                      disabled={
                        isRegistering || 
                        !selectedTeamId || 
                        isTeamAlreadyRegistered ||
                        !isCorrectGameForTournament ||
                        !isRegistrationOpen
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
        </div>
      </div>
    </div>
  );
}
