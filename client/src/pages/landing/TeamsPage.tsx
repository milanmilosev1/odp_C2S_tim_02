import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { Team } from "../../types/landing/types";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { ApiResponse } from "../../types/response/ApiResponse";

export default function TeamsPage() {
    const navigate = useNavigate();
    const [teams, setTeams] = useState<Team[]>([]);
    const [currentPage, setCurrentPage] = useState(1);

    const itemsPerPage = 9;

    const setDataState = <T,>(response: ApiResponse<T>, setState: React.Dispatch<React.SetStateAction<T>>) => {
        if (response.success && response.data) {
            setState(response.data ?? []);
        }
    };

    useEffect(() => {
        teamsApi.getAll().then(response => {
            setDataState(response, setTeams);
        });
    }, []);

    const { isAuthenticated, user } = useAuth();
    const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

    const totalPages = Math.ceil(teams.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedTeams = teams.slice(startIndex, startIndex + itemsPerPage);

    const handleNextPage = () => {
        if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
    };

    const handlePrevPage = () => {
        if (currentPage > 1) setCurrentPage((prev) => prev - 1);
    };

    const teamsReady = teams.length > 0;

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
                        <p className="text-xs uppercase tracking-[0.28em] text-white/50">All Teams</p>
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Discover Teams</h2>
                    </div>

                    <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-4">
                        {teamsReady ? (
                            paginatedTeams.map((team) => (
                                <div 
                                    key={team.id} 
                                    onClick={() => navigate(`/team/${team.id}`)}
                                    className="rounded-3xl border border-white/10 bg-white/5 p-5 cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all group"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <p className="text-lg font-semibold group-hover:text-blue-400 transition-colors">{team.name}</p>
                                            <p className="text-xs uppercase tracking-[0.28em] text-white/50">{team.tag}</p>
                                        </div>
                                        <div className="h-10 w-10 rounded-2xl border border-white/15 bg-[#f6f2e8] text-[#0b0f14] flex items-center justify-center text-xs font-semibold overflow-hidden">
                                            {/* We cast to any to access the logo if the backend returns it in list as well, else fallback to tag */}
                                            {(team as any).logo ? <img src={(team as any).logo} alt="Logo" className="w-full h-full object-cover" /> : team.tag}
                                        </div>
                                    </div>
                                    <p className="text-sm text-white/60">{team.members} active members</p>
                                </div>
                            ))
                        ) : (
                            Array.from({ length: itemsPerPage }).map((_, index) => (
                                <div key={index} className="rounded-3xl border border-white/10 bg-white/5 p-5 animate-pulse">
                                    <div className="h-4 w-2/3 bg-white/10 rounded mb-3" />
                                    <div className="h-3 w-1/2 bg-white/10 rounded mb-6" />
                                    <div className="h-3 w-1/3 bg-white/10 rounded" />
                                </div>
                            ))
                        )}
                    </div>

                    {teamsReady && totalPages > 1 && (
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
        </main>
    );
}
