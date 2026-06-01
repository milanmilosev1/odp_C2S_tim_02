import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { Game, Tournament } from "../../types/landing/types";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default function GamesPage() {
    const navigate = useNavigate();
    const [games, setGames] = useState<Game[]>([]);
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedGame, setSelectedGame] = useState<Game>();

    const itemsPerPage = 9;

    const setDataState = <T,>(response: ApiResponse<T>, setState: React.Dispatch<React.SetStateAction<T>>) => {
        if (response.success && response.data) {
            setState(response.data ?? []);
        }
    };

    useEffect(() => {
        gamesApi.getAll().then(response => {
            setDataState(response, setGames);
        });

        tournametsApi.getAll().then(response => {
            setDataState(response, setTournaments);
        });
    }, []);

    useEffect(() => {
        if (!selectedGame) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [selectedGame]);

    const { isAuthenticated, user } = useAuth();
    const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

    const totalPages = Math.ceil(games.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedGames = games.slice(startIndex, startIndex + itemsPerPage);

    const handleNextPage = () => {
        if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
    };

    const handlePrevPage = () => {
        if (currentPage > 1) setCurrentPage((prev) => prev - 1);
    };

    const gamesReady = games.length > 0;

    const isActiveTournament = (tournament: Tournament): boolean => {
        const status = String(tournament.status).toLowerCase();
        return status === "registration_open" || status === "ongoing" || status === "upcoming";
    };

    const selectedGameTournaments = selectedGame
        ? tournaments.filter((tournament) =>
            String(tournament.gameId) === String(selectedGame.id) &&
            isActiveTournament(tournament)
        )
        : [];

    return (
        <main className="min-h-screen bg-[#080b0f] text-[#e6e2d8] relative overflow-hidden flex flex-col">
            <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />

            <div className="relative grow">
                <LandingHeader isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />
                
                <section className="max-w-6xl mx-auto px-6 pt-24 pb-16">
                    <button 
                        onClick={() => navigate("/")}
                        className="mb-8 px-4 py-2 rounded-full border border-white/20 text-white/80 transition hover:bg-white/10 flex items-center gap-2 text-sm w-fit"
                    >
                        &larr; Back to homepage
                    </button>
                    <div className="mb-8">
                        <p className="text-xs uppercase tracking-[0.28em] text-white/50">All Games</p>
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Featured games</h2>
                    </div>

                    <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-4">
                        {gamesReady ? (
                            paginatedGames.map((game) => (
                                <button
                                    key={game.id}
                                    type="button"
                                    onClick={() => setSelectedGame(game)}
                                    aria-haspopup="dialog"
                                    className="group flex min-h-[390px] flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/80 shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-[#111824]"
                                >
                                    <div className="relative h-56 w-full overflow-hidden bg-[#141b26]">
                                        {game.logo ? (
                                            <img
                                                src={game.logo}
                                                alt={`${game.name} logo`}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-sky-500/20 via-violet-500/10 to-emerald-500/15">
                                                <span className="text-5xl font-black uppercase text-white/30">
                                                    {game.name.slice(0, 1)}
                                                </span>
                                            </div>
                                        )}
                                        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#0d1117] to-transparent" />
                                    </div>

                                    <div className="flex flex-1 flex-col justify-between p-6">
                                        <h3 className="text-left text-xl font-semibold tracking-tight text-white">
                                            {game.name}
                                        </h3>

                                        <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
                                            <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                                                    Genre
                                                </p>
                                                <p className="mt-1 truncate text-white/80">{game.genre}</p>
                                            </div>
                                            <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                                                    Team size
                                                </p>
                                                <p className="mt-1 text-white/80">{game.maxTeamSize}</p>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))
                        ) : (
                            Array.from({ length: itemsPerPage }).map((_, index) => (
                                <div key={index} className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/80 animate-pulse">
                                    <div className="h-56 w-full bg-white/10" />
                                    <div className="p-6">
                                        <div className="h-5 w-1/2 bg-white/10 rounded mb-4" />
                                        <div className="mt-8 grid grid-cols-2 gap-3">
                                            <div className="h-16 rounded-2xl bg-white/8" />
                                            <div className="h-16 rounded-2xl bg-white/8" />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {gamesReady && totalPages > 1 && (
                        <div className="mt-8 flex justify-center items-center gap-4">
                            <button 
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                                className="px-5 py-2 rounded-full border border-white/20 text-white/80 transition hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>
                            <span className="text-sm text-white/60">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button 
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                                className="px-5 py-2 rounded-full border border-white/20 text-white/80 transition hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </section>
            </div>
            
            <div className="mt-auto relative z-10">
                <LandingFooter isAuthenticated={false} />
            </div>

            {selectedGame && (
                <div className="fixed inset-0 z-50">
                    <div
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={() => setSelectedGame(undefined)}
                        aria-hidden
                    />

                    <div className="relative z-10 mx-auto mt-10 w-[min(960px,92vw)]">
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="game-modal-title"
                            className="max-h-[85vh] overflow-hidden rounded-[28px] border border-white/10 bg-[#0f141b] text-white/90 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)]"
                        >
                            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
                                <div>
                                    <p className="text-xs uppercase tracking-[0.28em] text-white/50">Game details</p>
                                    <h3 id="game-modal-title" className="text-2xl font-semibold">
                                        {selectedGame.name}
                                    </h3>
                                    <p className="mt-1 text-sm text-white/60">
                                        {selectedGame.genre} - max team size {selectedGame.maxTeamSize}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedGame(undefined)}
                                    className="h-9 w-9 rounded-full border border-white/20 text-white/70 transition hover:border-white/50 hover:text-white"
                                    aria-label="Close game details"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="grid max-h-[calc(85vh-86px)] gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-12">
                                <div className="lg:col-span-5">
                                    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#141b26]">
                                        <div className="h-72 w-full">
                                            {selectedGame.logo ? (
                                                <img
                                                    src={selectedGame.logo}
                                                    alt={`${selectedGame.name} logo`}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-sky-500/20 via-violet-500/10 to-emerald-500/15">
                                                    <span className="text-6xl font-black uppercase text-white/30">
                                                        {selectedGame.name.slice(0, 1)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                                            <p className="text-xs uppercase tracking-[0.24em] text-white/50">Genre</p>
                                            <p className="mt-1 font-semibold">{selectedGame.genre}</p>
                                        </div>
                                        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                                            <p className="text-xs uppercase tracking-[0.24em] text-white/50">Team size</p>
                                            <p className="mt-1 font-semibold">{selectedGame.maxTeamSize}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="lg:col-span-7">
                                    <div className="mb-4 flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-xs uppercase tracking-[0.28em] text-white/50">Active tournaments</p>
                                            <h4 className="mt-1 text-lg font-semibold">{selectedGameTournaments.length} available</h4>
                                        </div>
                                    </div>

                                    {selectedGameTournaments.length > 0 ? (
                                        <div className="space-y-3">
                                            {selectedGameTournaments.map((tournament) => (
                                                <div
                                                    key={tournament.id}
                                                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                                                >
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <p className="font-semibold text-white">{tournament.name}</p>
                                                            <p className="mt-1 text-sm text-white/50">{tournament.format}</p>
                                                        </div>
                                                        <span className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.16em] text-white/60">
                                                            {tournament.status}
                                                        </span>
                                                    </div>
                                                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                                        <div>
                                                            <p className="text-white/40">Prize pool</p>
                                                            <p className="font-semibold">{tournament.prizePool}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-white/40">Max teams</p>
                                                            <p className="font-semibold">{tournament.maxTeams ?? "-"}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-3xl border border-dashed border-white/10 bg-white/3 px-6 py-12 text-center">
                                            <p className="text-sm text-white/45">No active tournaments for this game right now.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
