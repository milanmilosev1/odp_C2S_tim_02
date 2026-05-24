// src/pages/user/UserTournamentsPage.tsx

import { useState, useMemo, useEffect } from "react";
import { TopNav } from "../../components/layout/TopNav";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { TournamentFormat, TournamentStatus } from "../../types/landing/types";
import type { Tournament, Team, Game } from "../../types/landing/types";

export default function UserTournamentsPage() {
  // --- STATE ZA PODATKE ---
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [myTeams, setMyTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- STATE ZA FILTERE ---
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGameId, setFilterGameId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterFormat, setFilterFormat] = useState<string>("all");

  // --- STATE ZA SELEKCIJU ---
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");

  // --- 1. DOBAVLJANJE PODATAKA SA BACKENDA ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        const [tRes, teamsRes, gamesRes] = await Promise.all([
          tournametsApi.getAll(),
          teamsApi.getAll(),
          gamesApi.getAll()
        ]);

        if (tRes.success) setTournaments(tRes.data ?? []);
        if (teamsRes.success) setMyTeams(teamsRes.data ?? []);
        if (gamesRes.success) setGames(gamesRes.data ?? []);

      } catch (error) {
        console.error("Greška pri učitavanju:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Pomoćna funkcija za pronalaženje imena igre ---
  // Pošto je t.gameId number, a g.id string, prebacujemo sve u string radi sigurnog poređenja
  const getGameName = (gameId: number) => {
    const game = games.find(g => String(g.id) === String(gameId));
    return game ? game.name : "Unknown Game";
  };

  // --- 2. LOGIKA FILTRIRANJA ---
  const filteredTournaments = useMemo(() => {
    return tournaments.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Poklapanje gameId (kastujemo t.gameId u string jer je filterGameId string)
      const matchesGame = filterGameId === "all" || String(t.gameId) === filterGameId;
      
      const matchesStatus = filterStatus === "all" || t.status === filterStatus;
      const matchesFormat = filterFormat === "all" || t.format === filterFormat;
      
      return matchesSearch && matchesGame && matchesStatus && matchesFormat;
    });
  }, [searchTerm, filterGameId, filterStatus, filterFormat, tournaments]);

  // --- 3. SLANJE REGISTRACIJE ---
  const handleRegister = async () => {
    if (!selectedTeamId || !selectedTournament) return;
    
    const payload = {
      tournamentId: selectedTournament.id,
      teamId: selectedTeamId
    };

    try {
      console.log("Registration Payload:", payload);
      alert(`Success: Team registered for ${selectedTournament.name}`);
    } catch (error) {
      alert("Registration failed.");
    }
  };

  const selectStyle = "bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-[10px] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none cursor-pointer uppercase tracking-wider transition-all hover:border-white/20";

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk',sans-serif]">
      {/* Glow efekti */}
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
            
            {/* --- LEVA KOLONA: FILTERI I LISTA --- */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Available Tournaments</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>

              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md flex-1">
                
                {/* Search i Select Filteri */}
                <div className="space-y-4 mb-8">
                  <input 
                    type="text"
                    placeholder="SEARCH TOURNAMENTS..."
                    className="w-full bg-[#0d1117]/50 border border-white/10 rounded-xl px-5 py-4 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] outline-none transition-all placeholder:text-white/10 focus:border-blue-500/30"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  
                  <div className="grid grid-cols-3 gap-3">
                    {/* Filter za igre - g.id se mapira u value */}
                    <select className={selectStyle} value={filterGameId} onChange={(e) => setFilterGameId(e.target.value)}>
                      <option value="all">ALL GAMES</option>
                      {games.map(game => (
                        <option key={game.id} value={game.id}>{game.name.toUpperCase()}</option>
                      ))}
                    </select>

                    {/* Filter za formate usklađen sa TournamentFormat konstantom */}
                    <select className={selectStyle} value={filterFormat} onChange={(e) => setFilterFormat(e.target.value)}>
                      <option value="all">ALL FORMATS</option>
                      <option value={TournamentFormat.SINGLE_ELIMINATION}>SINGLE ELIM</option>
                      <option value={TournamentFormat.DOUBLE_ELIMINATION}>DOUBLE ELIM</option>
                      <option value={TournamentFormat.ROUND_ROBIN}>ROUND ROBIN</option>
                    </select>

                    {/* Filter za statuse usklađen sa TournamentStatus konstantom */}
                    <select className={selectStyle} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                      <option value="all">ALL STATUSES</option>
                      <option value={TournamentStatus.REGISTRATION_OPEN}>OPEN</option>
                      <option value={TournamentStatus.ONGOING}>LIVE</option>
                      <option value={TournamentStatus.COMPLETED}>COMPLETED</option>
                    </select>
                  </div>
                </div>

                {/* Lista turnira */}
                <div className="grid gap-6">
                  {isLoading ? (
                    <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">Synchronizing...</p>
                  ) : filteredTournaments.length === 0 ? (
                    <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">No tournaments found</p>
                  ) : (
                    filteredTournaments.map((t) => (
                      <div 
                        key={t.id}
                        onClick={() => { setSelectedTournament(t); setSelectedTeamId(""); }}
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
                               {t.format.replace('_', ' ')}
                             </p>
                           </div>
                           <div className="text-right">
                              <span className={`px-3 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
                                t.status === TournamentStatus.REGISTRATION_OPEN ? "bg-emerald-500/10 text-emerald-400" :
                                t.status === TournamentStatus.ONGOING ? "bg-amber-500/10 text-amber-400" :
                                "bg-white/5 text-white/40"
                              }`}>
                                  {t.status === TournamentStatus.ONGOING ? "LIVE" : t.status.replace('_', ' ')}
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

            {/* --- DESNA KOLONA: REGISTRACIJA --- */}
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
                      
                      <div className="mt-12">
                        <label className="text-[10px] font-black text-[#f2f0e4]/20 uppercase tracking-[0.3em] block mb-3 ml-1">
                          Select Your Team
                        </label>
                        <select 
                          className="w-full bg-[#080b0f] border border-white/10 rounded-xl px-6 py-5 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] focus:border-blue-400 outline-none appearance-none cursor-pointer"
                          value={selectedTeamId}
                          onChange={(e) => setSelectedTeamId(e.target.value)}
                        >
                          <option value="">CHOOSE TEAM...</option>
                          {myTeams.map(team => (
                            <option key={team.id} value={team.id}>
                              [{team.tag}] {team.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button 
                      className="w-full bg-[#f2f0e4] text-[#080b0f] py-5 rounded-xl text-[11px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all duration-300 disabled:opacity-10 disabled:cursor-not-allowed"
                      disabled={!selectedTeamId || selectedTournament.status !== TournamentStatus.REGISTRATION_OPEN}
                      onClick={handleRegister}
                    >
                      {selectedTournament.status === TournamentStatus.REGISTRATION_OPEN ? 'Confirm Registration' : 'Registration Closed'}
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