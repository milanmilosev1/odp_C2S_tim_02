import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { Game, Team, Tournament } from "../../types/landing/types";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { ApiResponse } from "../../types/response/ApiResponse";
import { TournamentModal } from "../../components/landing/TournamentModal";

export default function TournamentsPage() {
    const navigate = useNavigate();
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [games, setGames] = useState<Game[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [activeTournament, setActiveTournament] = useState<Tournament | null>(null);

    const itemsPerPage = 9;

    const setDataState = <T,>(response: ApiResponse<T>, setState: React.Dispatch<React.SetStateAction<T>>) => {
        if (response.success && response.data) {
            setState(response.data ?? []);
        }
    }

    useEffect(() => {
        tournametsApi.getAll().then(response => {
            setDataState(response, setTournaments)
        })
        gamesApi.getAll().then(response => {
            setDataState(response, setGames)
        })
        teamsApi.getAll().then(response => {
            setDataState(response, setTeams)
        })
    }, []);

    const { isAuthenticated, user } = useAuth();
    const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

    const totalPages = Math.ceil(tournaments.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedTournaments = tournaments.slice(startIndex, startIndex + itemsPerPage);

    const handleNextPage = () => {
        if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
    };

    const handlePrevPage = () => {
        if (currentPage > 1) setCurrentPage((prev) => prev - 1);
    };

    const tournamentsReady = tournaments.length > 0;

    const formatTournamentDate = (value?: string): string => {
        if (!value) return "TBA";

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "TBA";

        return date.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    };

    const formatPrizePool = (value: string | number): string => {
        const amount = Number(value);
        if (Number.isNaN(amount)) return String(value);

        return new Intl.NumberFormat(undefined, {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0
        }).format(amount);
    };

    const statusClass = (status: string): string => {
        const normalizedStatus = status.toLowerCase();

        if (normalizedStatus.includes("open")) return "border-emerald-400/25 bg-emerald-400/10 text-emerald-300";
        if (normalizedStatus.includes("ongoing")) return "border-sky-400/25 bg-sky-400/10 text-sky-300";
        if (normalizedStatus.includes("closed")) return "border-amber-400/25 bg-amber-400/10 text-amber-300";
        if (normalizedStatus.includes("completed")) return "border-violet-400/25 bg-violet-400/10 text-violet-300";
        if (normalizedStatus.includes("cancelled")) return "border-red-400/25 bg-red-400/10 text-red-300";

        return "border-white/15 bg-white/8 text-white/65";
    };

    return (
        <main className="min-h-screen bg-[#080b0f] text-[#e6e2d8] relative overflow-hidden flex flex-col">
            <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />

            <div className="relative flex-grow">
                <LandingHeader isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />
                
                <section className="max-w-6xl mx-auto px-6 pt-24 pb-16">
                    <button 
                        onClick={() => navigate("/")}
                        className="mb-8 px-4 py-2 rounded-full border border-white/20 text-white/80 transition hover:bg-white/10 flex items-center gap-2 text-sm w-fit"
                    >
                        &larr; Back to homepage
                    </button>
                    <div className="mb-8">
                        <p className="text-xs uppercase tracking-[0.28em] text-white/50">All Tournaments</p>
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Explore Events</h2>
                    </div>

                    <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-4">
                        {tournamentsReady ? (
                            paginatedTournaments.map((tournament) => (
                                <button
                                    key={tournament.id}
                                    type="button"
                                    onClick={() => setActiveTournament(tournament)}
                                    aria-haspopup="dialog"
                                    className="group relative min-h-[330px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 p-5 text-left shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-[#111824]"
                                >
                                    <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-sky-400/10 to-transparent opacity-70 transition-opacity group-hover:opacity-100" />

                                    <div className="relative flex h-full flex-col">
                                        <div className="flex h-24 items-start justify-between gap-4">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/35">
                                                    Tournament
                                                </p>
                                                <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-white">
                                                    {tournament.name}
                                                </h3>
                                            </div>
                                            <span className={`shrink-0 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${statusClass(String(tournament.status))}`}>
                                                {tournament.status}
                                            </span>
                                        </div>

                                        <div className="mt-5 h-20 rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                                                Format
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-white/80">{tournament.format}</p>
                                        </div>

                                        <div className="mt-auto pt-5">
                                            <div className="grid grid-cols-2 gap-3 text-sm">
                                                <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                                                        Prize
                                                    </p>
                                                    <p className="mt-1 font-semibold text-white">
                                                        {formatPrizePool(tournament.prizePool)}
                                                    </p>
                                                </div>
                                                <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                                                        Starts
                                                    </p>
                                                    <p className="mt-1 font-semibold text-white">
                                                        {formatTournamentDate(tournament.startDate)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))
                        ) : (
                            Array.from({ length: itemsPerPage }).map((_, index) => (
                                <div key={index} className="min-h-[330px] rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 p-5 animate-pulse">
                                    <div className="flex justify-between gap-4">
                                        <div className="w-full">
                                            <div className="h-3 w-24 bg-white/10 rounded mb-4" />
                                            <div className="h-6 w-2/3 bg-white/10 rounded" />
                                        </div>
                                        <div className="h-7 w-24 rounded-full bg-white/10" />
                                    </div>
                                    <div className="mt-6 h-16 rounded-2xl bg-white/8" />
                                    <div className="mt-16 grid grid-cols-2 gap-3">
                                        <div className="h-16 rounded-2xl bg-white/8" />
                                        <div className="h-16 rounded-2xl bg-white/8" />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {tournamentsReady && totalPages > 1 && (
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
                <LandingFooter isAuthenticated={false}  />
            </div>

            <TournamentModal
                tournament={activeTournament}
                isOpen={activeTournament !== null}
                onClose={() => setActiveTournament(null)}
                games={games}
                teams={teams}
            />
        </main>
    );
}
