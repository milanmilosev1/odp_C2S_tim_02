import { useEffect, useMemo, useState } from "react";
import { Empty, ErrorBox, Spinner } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { TournamentModal } from "../../components/landing/TournamentModal";
import type { Game, Team, Tournament } from "../../types/landing/types";

const formatDate = (value?: string) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("sr-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatValue = (value: string | number) => {
  return String(value).replace("_", " ");
};

export default function UserWatchlistPage() {
  const { user } = useAuth();

  const [watchlist, setWatchlist] = useState<Tournament[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<Tournament>();
  const [isLoading, setIsLoading] = useState(true);
  const [removingTournamentId, setRemovingTournamentId] = useState<number | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);

  const loadWatchlist = async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(undefined);

    const [watchlistResponse, gamesResponse, teamsResponse] = await Promise.all([
      tournametsApi.getWatchedTournaments(Number(user.id)),
      gamesApi.getAll(),
      teamsApi.getAll(),
    ]);

    if (watchlistResponse.success) {
      setWatchlist(watchlistResponse.data ?? []);
    } else {
      setError(watchlistResponse.message || "Failed to load watchlist");
    }

    if (gamesResponse.success) {
      setGames(gamesResponse.data ?? []);
    }

    if (teamsResponse.success) {
      setTeams(teamsResponse.data ?? []);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    loadWatchlist();
  }, [user?.id]);

  const stats = useMemo(() => {
    const activeStatuses = [
      "upcoming",
      "ongoing",
      "registration_open",
      "registration_closed",
    ];

    const active = watchlist.filter((tournament) =>
      activeStatuses.includes(String(tournament.status).toLowerCase())
    ).length;

    const completed = watchlist.filter(
      (tournament) => String(tournament.status).toLowerCase() === "completed"
    ).length;

    return {
      total: watchlist.length,
      active,
      completed,
    };
  }, [watchlist]);

  const getGameLogo = (gameId: number) => {
    const game = games.find((item) => Number(item.id) === Number(gameId));
    return game?.logo || "";
  };

  const handleRemoveFromWatchlist = async (tournamentId: number) => {
    if (!user?.id) return;

    setRemovingTournamentId(tournamentId);
    setError(undefined);

    const response = await tournametsApi.removeTournamentFromWatchList(
      tournamentId,
      Number(user.id)
    );

    if (response.success) {
      setWatchlist((current) =>
        current.filter((tournament) => Number(tournament.id) !== tournamentId)
      );
    } else {
      setError(response.message || "Failed to remove tournament from watchlist");
    }

    setRemovingTournamentId(undefined);
  };

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk','Segoe_UI',sans-serif]">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]"
      />

      <div className="relative z-10">
        <TopNav />

        <main className="max-w-6xl mx-auto px-5 py-8 space-y-8">
          <div className="space-y-2 text-left">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase">
              Watchlist
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#f2f0e4]">
              Followed <span className="text-blue-400 italic">tournaments</span>
            </h1>
          </div>

          {error && <ErrorBox message={error} />}

          <section className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/5 bg-white/3 p-4">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-white/25">
                Total
              </p>
              <p className="mt-2 text-2xl font-black text-white">{stats.total}</p>
            </div>

            <div className="rounded-xl border border-white/5 bg-white/3 p-4">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-white/25">
                Active
              </p>
              <p className="mt-2 text-2xl font-black text-blue-400">{stats.active}</p>
            </div>

            <div className="rounded-xl border border-white/5 bg-white/3 p-4">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-white/25">
                Completed
              </p>
              <p className="mt-2 text-2xl font-black text-emerald-400">
                {stats.completed}
              </p>
            </div>
          </section>

          <section className="space-y-5">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-lg font-bold tracking-widest text-white uppercase italic">
                My Watchlist
              </h2>
              <div className="h-px flex-1 ml-8 bg-white/10" />
            </div>

            <div className="bg-white/2 border border-white/5 rounded-3xl p-5 backdrop-blur-md">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Spinner size={24} />
                </div>
              ) : watchlist.length === 0 ? (
                <Empty message="You are not watching any tournaments yet." />
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {watchlist.map((tournament) => {
                    const tournamentId = Number(tournament.id);
                    const logo = tournament.logo || getGameLogo(tournament.gameId);
                    const isRemoving = removingTournamentId === tournamentId;

                    return (
                      <article
                        key={tournament.id}
                        onClick={() => setSelectedTournament(tournament)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setSelectedTournament(tournament);
                          }
                        }}
                        className="flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#11151b] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-[#151b23] focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10"
                      >
                        <div className="space-y-4">
                          <div className="flex items-start gap-4">
                            {logo && (
                              <img
                                src={logo}
                                alt={tournament.name}
                                className="h-12 w-12 shrink-0 rounded-xl border border-white/10 bg-black/30 object-cover"
                              />
                            )}

                            <div className="min-w-0">
                              <p className="text-blue-400 text-[10px] font-bold uppercase">
                                {formatValue(tournament.status).toUpperCase()}
                              </p>

                              <h2 className="mt-1 text-xl font-bold leading-tight text-[#f2f0e4]">
                                {tournament.name}
                              </h2>
                            </div>
                          </div>

                          <div className="text-xs text-white/65 space-y-1.5">
                            <p>
                              <span className="text-white/35">Format:</span>{" "}
                              {formatValue(tournament.format)}
                            </p>

                            <p>
                              <span className="text-white/35">Prize pool:</span>{" "}
                              {typeof tournament.prizePool === "number"
                                ? tournament.prizePool.toLocaleString()
                                : tournament.prizePool}
                            </p>

                            <p>
                              <span className="text-white/35">Start date:</span>{" "}
                              {formatDate(tournament.startDate)}
                            </p>

                            <p>
                              <span className="text-white/35">
                                Registration deadline:
                              </span>{" "}
                              {formatDate(tournament.registrationDeadline)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleRemoveFromWatchlist(tournamentId);
                          }}
                          disabled={isRemoving}
                          className="w-full rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[10px] font-bold uppercase tracking-wide text-red-300 transition-all hover:bg-red-500/20 disabled:cursor-wait disabled:opacity-50"
                        >
                          {isRemoving ? "Removing..." : "Remove from watchlist"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>

      <TournamentModal
        tournament={selectedTournament}
        isOpen={Boolean(selectedTournament)}
        onClose={() => setSelectedTournament(undefined)}
        games={games}
        teams={teams}
      />
    </div>
  );
}
