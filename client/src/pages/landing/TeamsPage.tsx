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
                                <article
                                    key={team.id} 
                                    onClick={() => navigate(`/team/${team.id}`)}
                                    className="group flex min-h-[330px] cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-[#111824]"
                                >
                                    <div className="relative h-44 w-full overflow-hidden bg-[#141b26]">
                                        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-emerald-500/15 via-sky-500/10 to-violet-500/15">
                                            {team.logo ? (
                                                <img
                                                    src={team.logo}
                                                    alt={`${team.name} logo`}
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <span className="text-6xl font-black uppercase text-white/30">
                                                    {team.name.slice(0, 1)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#0d1117] to-transparent" />
                                    </div>

                                    <div className="flex flex-1 flex-col justify-between p-6">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/35">
                                                {team.tag}
                                            </p>
                                            <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-white group-hover:text-blue-300 transition-colors">
                                                {team.name}
                                            </h3>
                                        </div>

                                        <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
                                            <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                                                    Members
                                                </p>
                                                <p className="mt-1 font-semibold text-white">{team.members}</p>
                                            </div>
                                            <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                                                    Profile
                                                </p>
                                                <p className="mt-1 font-semibold text-white/80">View</p>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))
                        ) : (
                            Array.from({ length: itemsPerPage }).map((_, index) => (
                                <div key={index} className="min-h-[330px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d1117]/85 animate-pulse">
                                    <div className="h-44 w-full bg-white/10" />
                                    <div className="p-6">
                                        <div className="h-3 w-20 bg-white/10 rounded mb-4" />
                                        <div className="h-6 w-2/3 bg-white/10 rounded" />
                                        <div className="mt-8 grid grid-cols-2 gap-3">
                                            <div className="h-16 rounded-2xl bg-white/8" />
                                            <div className="h-16 rounded-2xl bg-white/8" />
                                        </div>
                                    </div>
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
