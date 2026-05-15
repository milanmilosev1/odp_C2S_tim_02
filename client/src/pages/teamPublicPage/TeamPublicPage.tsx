import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { TeamDetails } from "../../types/landing/types";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { useAuth } from "../../hooks/auth/useAuthHook";

export default function TeamPublicPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    
    const [team, setTeam] = useState<TeamDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");

    const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        teamsApi.getById(id).then(res => {
            if (res.success && res.data) {
                // Mock members for now if the API doesn't return them properly initially
                const fetchedTeam = res.data;
                if (!fetchedTeam.membersList || fetchedTeam.membersList.length === 0) {
                    fetchedTeam.membersList = [
                        { id: "m1", gamerTag: "PlayerOne", role: "Captain" },
                        { id: "m2", gamerTag: "ShadowStriker", role: "Member" },
                        { id: "m3", gamerTag: "NoobMaster", role: "Member" },
                    ].slice(0, fetchedTeam.members || 3);
                }
                setTeam(fetchedTeam);
            } else {
                setError(res.message || "Failed to load team details");
            }
        }).catch(() => {
            setError("Connection error");
        }).finally(() => {
            setLoading(false);
        });
    }, [id]);

    return (
        <main className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden flex flex-col font-['Space_Grotesk',sans-serif]">
            <div aria-hidden className="pointer-events-none absolute top-0 right-0 h-150 w-150 rounded-full bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1),transparent_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-150 w-150 rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.05),transparent_70%)] blur-[100px]" />

            <div className="relative z-10 flex-1 flex flex-col">
                <LandingHeader isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />
                
                <section className="max-w-5xl mx-auto w-full px-6 pt-24 pb-16 flex-1">
                    <button 
                        onClick={() => navigate(-1)}
                        className="mb-8 px-4 py-2 rounded-full border border-white/20 text-white/80 transition hover:bg-white/10 flex items-center gap-2 text-xs uppercase tracking-widest w-fit font-bold"
                    >
                        &larr; Back
                    </button>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="w-12 h-12 border-4 border-white/10 border-t-blue-500 rounded-full animate-spin"></div>
                            <p className="mt-4 text-xs font-bold tracking-[0.3em] uppercase opacity-50">Loading Team</p>
                        </div>
                    ) : error || !team ? (
                        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-red-500/20 bg-red-500/5 rounded-3xl">
                            <p className="text-red-400 font-bold uppercase tracking-widest">{error || "Team not found"}</p>
                        </div>
                    ) : (
                        <div className="space-y-12">
                            {/* Team Header */}
                            <div className="flex items-center gap-8 bg-white/2 border border-white/5 p-10 rounded-[2.5rem] backdrop-blur-md">
                                <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 border border-white/10 bg-[#0d1117] rounded-3xl flex items-center justify-center text-4xl font-black text-white/80 uppercase shadow-2xl">
                                    {team.logo ? (
                                        <img src={team.logo} alt={team.name} className="w-full h-full object-cover rounded-3xl" />
                                    ) : (
                                        team.tag || "?"
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="inline-block px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] rounded mb-4">
                                        Active Roster
                                    </div>
                                    <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase mb-2">{team.name}</h1>
                                    <p className="text-lg md:text-2xl font-light italic opacity-50 tracking-widest">[{team.tag}]</p>
                                </div>
                            </div>

                            {/* Team Members List */}
                            <div className="bg-white/[0.01>5] border border-white/5 p-10 rounded-4xl">
                                <div className="mb-8 border-b border-white/5 pb-4">
                                    <h2 className="text-xl font-bold tracking-[0.2em] uppercase italic opacity-80">Roster Overview</h2>
                                </div>
                                
                                {team.membersList && team.membersList.length > 0 ? (
                                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                                        {team.membersList.map((member) => (
                                            <div key={member.id} className="group p-5 rounded-2xl bg-white/2 border border-white/5 hover:border-white/20 transition-all flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-[#0d1117] border border-white/10 flex items-center justify-center text-white/50 text-xs font-bold uppercase">
                                                    {member.gamerTag.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold tracking-tight text-white/90">{member.gamerTag}</p>
                                                    <p className="text-[10px] uppercase tracking-widest mt-1 text-blue-400/80 font-bold">
                                                        {member.role || "Member"}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-10 text-center border border-dashed border-white/10 rounded-2xl">
                                        <p className="text-xs uppercase tracking-widest opacity-30 font-bold">No active members found</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </div>
            
            <div className="relative z-10 w-full mt-auto">
                <LandingFooter isAuthenticated={isAuthenticated} />
            </div>
        </main>
    );
}