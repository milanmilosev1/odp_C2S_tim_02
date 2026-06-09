import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Tournament, Game, Team } from "../../types/landing/types";
import type { Match } from "../../types/admin/types";
import { BracketDiagram } from "./BracketDiagram";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import AuthContext from "../../contexts/auth/AuthContext";

type TournamentModalProps = {
  tournament?: Tournament;
  isOpen: boolean;
  onClose: () => void;
  games?: Game[];
  teams?: Team[];
};

export function TournamentModal({ tournament, isOpen, onClose, games = [], teams = [] }: TournamentModalProps) {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const [isWatched, setIsWatched] = useState(false);
  const [isLoadingWatchlist, setIsLoadingWatchlist] = useState(false);
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoadingBracket, setIsLoadingBracket] = useState(false);

  const currentUserId = authContext?.user?.id;
  const isAuthenticated = !!authContext?.user;

  useEffect(() => {
    if (!isOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen, tournament?.minTeamSize]);

  // Check if tournament is in user's watchlist
  useEffect(() => {
    if (isOpen && tournament && isAuthenticated && currentUserId) {
      checkIfWatched();
    }
  }, [isOpen, tournament?.id, currentUserId, isAuthenticated]);

  useEffect(() => {
    let isActive = true;

    const loadTournamentBracket = async () => {
      if (!isOpen || !tournament) {
        setMatches([]);
        return;
      }

      setIsLoadingBracket(true);

      try {
        const response = await tournametsApi.getTournamnentDetails(Number(tournament.id));

        if (isActive) {
          setMatches(response.success && response.data ? response.data.matches ?? [] : []);
        }
      } finally {
        if (isActive) {
          setIsLoadingBracket(false);
        }
      }
    };

    loadTournamentBracket();

    return () => {
      isActive = false;
    };
  }, [isOpen, tournament?.id]);

  const checkIfWatched = async () => {
    if (!tournament || !currentUserId) return;
    try {
      const res = await tournametsApi.getWatchedTournaments(Number(currentUserId));
      if (res.success && res.data) {
        const isInWatchlist = res.data.some(t => String(t.id) === String(tournament.id));
        setIsWatched(isInWatchlist);
      }
    } catch {
      // Silently fail
    }
  };

  const handleToggleWatchlist = async () => {
    if (!tournament || !currentUserId) return;
    setIsLoadingWatchlist(true);
    try {
      const res = isWatched
        ? await tournametsApi.removeTournamentFromWatchList(Number(tournament.id), Number(currentUserId))
        : await tournametsApi.addTournamentToWatchList(Number(tournament.id), Number(currentUserId));
      
      if (res.success) {
        setIsWatched(!isWatched);
      }
    } catch {
      // Handle error silently
    } finally {
      setIsLoadingWatchlist(false);
    }
  };

  const getGameName = (gameId: number | string): string => {
    const game = games.find((g) => String(g.id) === String(gameId));
    return game ? game.name : `Game #${gameId}`;
  };

  const getTeamName = (teamId: number): string => {
    const team = teams.find((candidate) => Number(candidate.id) === Number(teamId));
    return team?.tag ?? `Team #${teamId}`;
  };

  const handleMatchSelect = (match: Match) => {
    onClose();
    navigate(`/matches/${match.id}`);
  };

  if (!isOpen || !tournament) return <></>;


  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 mx-auto mt-10 w-[min(960px,92vw)]">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tournament-modal-title"
          className="rounded-[28px] border border-white/10 bg-[#0f141b] text-white/90 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] max-h-[85vh] flex flex-col"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-white/50">Tournament details</p>
              <h3 id="tournament-modal-title" className="text-xl font-semibold">
                {tournament.name}
              </h3>
              <p className="text-sm text-white/60 mt-1">{getGameName(tournament.gameId)} - {tournament.format}</p>
            </div>
            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={handleToggleWatchlist}
                  disabled={isLoadingWatchlist}
                  className={`px-4 py-2 rounded-full border text-sm font-semibold transition ${
                    isWatched
                      ? "bg-blue-500/20 border-blue-500/50 text-blue-300 hover:bg-blue-500/30"
                      : "bg-white/5 border-white/20 text-white/70 hover:bg-white/10 hover:border-white/50"
                  } disabled:opacity-50`}
                >
                  {isLoadingWatchlist ? "..." : isWatched ? "★ Watching" : "☆ Watch"}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="h-9 w-9 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/50 transition"
                aria-label="Close tournament details"
              >
                ×
              </button>
            </div>
          </div>

          <div className="px-6 py-5 grid gap-6 overflow-y-auto min-h-0">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Status</p>
                <p className="font-semibold mt-1">{tournament.status}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Prize pool</p>
                <p className="font-semibold mt-1">{tournament.prizePool ?? "-"}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Min team size</p>
                <p className="font-semibold mt-1">{tournament.minTeamSize ?? "-"}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Registration deadline</p>
                <p className="font-semibold mt-1">{tournament.registrationDeadline?.split("T")[0] ?? "-"}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Game</p>
                <p className="font-semibold mt-1">{getGameName(tournament.gameId)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Format</p>
                <p className="font-semibold mt-1">{tournament.format}</p>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-white/50 mb-3">Bracket</p>
              {isLoadingBracket ? (
                <div className="rounded-[32px] border border-white/10 bg-white/5 px-6 py-12 text-center">
                  <p className="text-xs uppercase tracking-[0.28em] text-white/35">Loading bracket</p>
                </div>
              ) : matches.length > 0 ? (
                <BracketDiagram matches={matches} getTeamName={getTeamName} onMatchSelect={handleMatchSelect} />
              ) : (
                <div className="rounded-[32px] border border-dashed border-white/10 bg-white/5 px-6 py-12 text-center">
                  <p className="text-sm text-white/45">No bracket has been generated for this tournament yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
