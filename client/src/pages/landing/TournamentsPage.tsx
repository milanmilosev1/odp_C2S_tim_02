import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { Tournament } from "../../types/landing/types";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import type { ApiResponse } from "../../types/response/ApiResponse";
import { TournamentModal } from "../../components/landing/TournamentModal";

export default function TournamentsPage() {
    const navigate = useNavigate();
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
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
                                    className="rounded-3xl border border-white/10 bg-white/5 p-5 flex flex-col gap-4 text-left transition hover:border-white/30 hover:bg-white/10"
                                >
                                    <div>
                                        <p className="text-lg font-semibold">{tournament.name}</p>
                                        <p className="text-sm text-white/60">{tournament.gameId} - {tournament.format}</p>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-white/50">Prize</span>
                                        <span className="font-semibold">{tournament.prizePool}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-white/50">Status</span>
                                        <span className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/60">{tournament.status}</span>
                                    </div>
                                </button>
                            ))
                        ) : (
                            Array.from({ length: itemsPerPage }).map((_, index) => (
                                <div key={index} className="rounded-3xl border border-white/10 bg-white/5 p-5 animate-pulse">
                                    <div className="h-4 w-2/3 bg-white/10 rounded mb-3" />
                                    <div className="h-3 w-1/2 bg-white/10 rounded mb-6" />
                                    <div className="h-3 w-full bg-white/10 rounded mb-2" />
                                    <div className="h-3 w-3/4 bg-white/10 rounded" />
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
            />
        </main>
    );
}
