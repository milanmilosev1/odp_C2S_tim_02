// src/pages/user/UserGames.tsx

import { useEffect, useState, useMemo } from "react";
import { Empty, Spinner } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";

interface ParticipatedGame {
  id: number; // Služi kao gameId
  title: string;
  genre: string;
  tournamentCount: number;
}

interface PlayerMatch {
  id: number;
  gameId: number; // Dodato radi preciznog filtriranja preko ID-ja
  gameTitle: string; // Zadržano za brzi ispis na kartici meča
  tournamentName: string;
  opposingTeam: string;
  result: "WIN" | "LOSS";
  score: string;
  date: string;
}

export default function UserGames() {
  // --- STATE ZA PODATKE ---
  const [myGames, setMyGames] = useState<ParticipatedGame[]>([]);
  const [recentMatches, setRecentMatches] = useState<PlayerMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- STATE ZA FILTERE ---
  const [filterGame, setFilterGame] = useState<string | number>("all");

  // --- DOBAVLJANJE PODATAKA ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Sinhronizacija sa backend rutama
        const [gamesRes, matchesRes] = await Promise.all([
          fetch("/api/users/me/active-games"), // Prilagodi tvojoj ruti za igre igrača
          fetch("/api/users/me/matches")       // Prilagodi tvojoj ruti za mečeve igrača
        ]);

        if (!gamesRes.ok || !matchesRes.ok) {
          throw new Error("Neuspešno povlačenje podataka sa servera.");
        }

        const [gamesData, matchesData] = await Promise.all([
          gamesRes.json(),
          matchesRes.json()
        ]);

        setMyGames(gamesData);
        setRecentMatches(matchesData);

      } catch (error) {
        console.error("Greška pri učitavanju podataka:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- LOGIKA FILTRIRANJA ISTORIJE (useMemo preko gameId) ---
  const filteredMatches = useMemo(() => {
    return recentMatches.filter((match) => {
      const matchesGame = filterGame === "all" || match.gameId === Number(filterGame);
      return matchesGame;
    });
  }, [filterGame, recentMatches]);

  // Identican stil za select iz tvoje UserTournamentsPage
  const selectStyle = "bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-[10px] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none cursor-pointer uppercase tracking-wider transition-all hover:border-white/20";

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk','Segoe_UI',sans-serif]">
      {/* Ambijentalni radijalni gradijenti */}
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />

      <div className="relative z-10">
        <TopNav />

        <div className="max-w-7xl mx-auto px-6 py-12 space-y-16">
          
          {/* Header sekcija */}
          <div className="space-y-2 text-left">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase"> Games </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
              My games and <span className="text-blue-400 italic">history</span>
            </h1>
          </div>

          <div className="space-y-16">
            
            {/* GORNJA SEKCIJA: IGRE U KOJIMA JE IGRAO */}
            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">My Active Games</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>

              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                {isLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : myGames.length === 0 ? (
                  <Empty message="You haven't participated in any game tournaments yet." />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myGames.map((game) => (
                      <div
                        key={game.id}
                        // Klikom na karticu aktiviramo filter prosleđivanjem ID-ja igre
                        onClick={() => setFilterGame(game.id)}
                        className={`group flex items-center justify-between p-6 rounded-2xl border transition-all cursor-pointer ${
                          Number(filterGame) === game.id
                            ? "bg-blue-500/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                            : "bg-[#0d1117]/50 border-white/5 hover:border-[#f2f0e4]/20"
                        }`}
                      >
                        <div className="space-y-1">
                          <p className={`font-bold tracking-tight transition-colors text-lg ${
                            Number(filterGame) === game.id ? "text-blue-400" : "text-[#f2f0e4]"
                          }`}>
                            {game.title}
                          </p>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase">
                              {game.genre}
                            </span>
                            <span className="w-1 h-1 bg-white/20 rounded-full" />
                            <span className="text-[10px] text-[#f2f0e4]/50 font-medium tracking-wide">
                              {game.tournamentCount} {game.tournamentCount === 1 ? 'Tournament' : 'Tournaments'}
                            </span>
                          </div>
                        </div>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                          Number(filterGame) === game.id
                            ? "bg-[#f2f0e4] text-[#080b0f]"
                            : "bg-white/5 group-hover:bg-[#f2f0e4] group-hover:text-[#080b0f]"
                        }`}>
                          <span className="text-xs">→</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* DONJA SEKCIJA: ISTORIJA MEČEVA SA SELEKTOROM */}
            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-6">
                  <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Match History</h2>
                  
                  {/* SELECT DROPDOWN sa value podešenim na ID igre */}
                  <select 
                    className={selectStyle} 
                    value={filterGame} 
                    onChange={(e) => {
                      const val = e.target.value;
                      setFilterGame(val === "all" ? "all" : Number(val));
                    }}
                  >
                    <option value="all">ALL GAMES</option>
                    {myGames.map(g => (
                      <option key={g.id} value={g.id}>{g.title.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>

              <div className="bg-gradient-to-r from-white/2 to-transparent border border-white/5 rounded-[2.5rem] p-8 lg:p-10 backdrop-blur-md">
                {isLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : filteredMatches.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-4">
                    <Empty message="No match history matches your filter." />
                    {filterGame !== "all" && (
                      <button 
                        onClick={() => setFilterGame("all")}
                        className="text-[10px] font-bold text-blue-400 tracking-widest uppercase hover:underline"
                      >
                        Reset Filter
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredMatches.map((match) => (
                      <div 
                        key={match.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-6 rounded-2xl bg-[#0d1117]/40 border border-white/5 gap-4 hover:bg-[#0d1117]/60 transition-all"
                      >
                        <div className="space-y-1">
                          <span className="text-[9px] font-black tracking-widest uppercase bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
                            {match.gameTitle}
                          </span>
                          <h4 className="font-bold text-[#f2f0e4] tracking-tight text-lg mt-1">
                            vs {match.opposingTeam}
                          </h4>
                          <p className="text-xs text-[#f2f0e4]/40 font-medium">
                            {match.tournamentName}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-8 border-t border-white/5 sm:border-0 pt-4 sm:pt-0">
                          <div className="text-left sm:text-right space-y-1">
                            <span className={`text-xs font-black tracking-wider uppercase px-2 py-0.5 rounded inline-block ${
                              match.result === "WIN" 
                                ? "bg-emerald-500/10 text-emerald-400" 
                                : "bg-red-500/10 text-red-400"
                            }`}>
                              {match.result}
                            </span>
                            <p className="text-sm font-bold tracking-tight text-[#f2f0e4] font-mono mt-1">
                              {match.score}
                            </p>
                          </div>
                          
                          <div className="text-right min-w-[70px]">
                            <p className="text-[10px] text-[#f2f0e4]/30 font-bold tracking-wider uppercase">
                              {match.date}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}