import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Empty, Spinner, ErrorBox } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { matchApi } from "../../api_services/matches/MatchesAPIServices";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { Tournament } from "../../types/landing/types";

interface ParticipatedGame {
  id: number;
  title: string;
  genre: string;
  tournamentCount: number;
}

interface PlayerMatch {
  id: number;
  gameId: number;
  gameTitle: string;
  tournamentName: string;
  opposingTeam: string;
  result: "WIN" | "LOSS" | "PENDING";
  score: string;
  date: string;
}

export default function UserGames() {
  const navigate = useNavigate();
  // --- AUTH CONTEXT ---
  // const authContext = useContext(AuthContext);

  // --- STATE ZA PODATKE ---
  const [myGames, setMyGames] = useState<ParticipatedGame[]>([]);
  const [recentMatches, setRecentMatches] = useState<PlayerMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();

  // --- STATE ZA FILTERE ---
  const [filterGame, setFilterGame] = useState<string | number>("all");

  // --- DOBAVLJANJE PODATAKA ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(undefined);

        // Fetch all games, user's matches, and user's teams in parallel
        const [gamesRes, matchesRes, teamsRes] = await Promise.all([
          gamesApi.getAll(),
          matchApi.getLiveMatchesForUser(),
          teamsApi.getMyTeams()
        ]);

        if (!gamesRes.success || !matchesRes.success || !teamsRes.success) {
          throw new Error(gamesRes.message || matchesRes.message || teamsRes.message || "Failed to fetch data");
        }

        const games = gamesRes.data ?? [];
        const matches = matchesRes.data ?? [];
        const teams = teamsRes.data ?? [];

        // Get unique tournament IDs from matches
        const uniqueTournamentIds = Array.from(new Set(matches.map(m => m.tournamentId)));
        
        // Fetch tournament details for all unique tournaments
        const tournamentDetailsPromises = uniqueTournamentIds.map(id =>
          tournametsApi.getTournamnentDetails(id)
        );
        const tournamentDetailsResponses = await Promise.all(tournamentDetailsPromises);
        
        // Create a map of tournament details for easy lookup
        const tournamentMap = new Map<number, Tournament>();
        tournamentDetailsResponses.forEach(res => {
          if (res.success && res.data?.tournament) {
            tournamentMap.set(res.data.tournament.id as number, res.data.tournament);
          }
        });

        // Transform games to ParticipatedGame format
        // Group matches by gameId to count tournaments per game
        const gameToTournaments = new Map<number, Set<number>>();
        matches.forEach(match => {
          const tournament = tournamentMap.get(match.tournamentId);
          if (tournament) {
            const gameId = Number(tournament.gameId);
            if (!gameToTournaments.has(gameId)) {
              gameToTournaments.set(gameId, new Set());
            }
            gameToTournaments.get(gameId)!.add(match.tournamentId);
          }
        });

        const participatedGames = games
          .filter(game => gameToTournaments.has(Number(game.id)))
          .map(game => ({
            id: Number(game.id),
            title: game.name,
            genre: String(game.genre),
            tournamentCount: gameToTournaments.get(Number(game.id))?.size ?? 0
          }));

        // Get user's team IDs for determining win/loss
        const userTeamIds = teams.map(t => Number(t.id));

        // Transform matches to PlayerMatch format
        const playerMatches = matches.map(match => {
          // Determine which team the user was on and who the opponent is
          let userTeamId: number | undefined = undefined;
          let opposingTeamId: number | undefined = undefined;

          if (userTeamIds.includes(match.team1Id)) {
            userTeamId = match.team1Id;
            opposingTeamId = match.team2Id;
          } else if (userTeamIds.includes(match.team2Id)) {
            userTeamId = match.team2Id;
            opposingTeamId = match.team1Id;
          }

          // Determine match result
          let result: "WIN" | "LOSS" | "PENDING" = "PENDING";
          if (match.status === "completed" || match.status === "played") {
            if (userTeamId) {
              if (match.winnerId === userTeamId) {
                result = "WIN";
              } else if (match.winnerId !== userTeamId) {
                result = "LOSS";
              }
            }
          }

          const tournament = tournamentMap.get(match.tournamentId);
          
          return {
            id: match.id,
            gameId: tournament ? Number(tournament.gameId) : 0,
            gameTitle: tournament?.name ?? "Tournament Match",
            tournamentName: tournament?.name ?? `Tournament ${match.tournamentId}`,
            opposingTeam: `Team ${opposingTeamId ?? match.team2Id}`,
            result: result,
            score: match.score || "TBD",
            date: match.playedAt 
              ? new Date(match.playedAt).toLocaleDateString() 
              : new Date(match.scheduledAt).toLocaleDateString()
          } as PlayerMatch;
        });

        setMyGames(participatedGames);
        setRecentMatches(playerMatches);

      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err instanceof Error ? err.message : "Failed to load games and matches");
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
            
            {/* Error Display */}
            {error && (
              <ErrorBox message={error} />
            )}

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
                      <button 
                        key={match.id}
                        type="button"
                        onClick={() => navigate(`/matches/${match.id}`)}
                        className="flex w-full flex-col sm:flex-row sm:items-center justify-between p-6 rounded-2xl bg-[#0d1117]/40 border border-white/5 gap-4 hover:bg-[#0d1117]/60 transition-all text-left"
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
                      </button>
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
