// src/pages/user/UserTeamsPage.tsx

import { useEffect, useState } from "react";
import { Spinner } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { CreateTeamModal } from "./CreateTeamModal";
import { TeamDetailsModal } from "./TeamDetailsModal";
import type { Team } from "../../types/landing/types";
import type { Game } from "../../types/landing/types";

export interface TeamDetails {
  id: number;
  name: string;
  tag: string;
  gameId: number;
  memberCount: number;
  isCaptain: boolean;
  logo?: string;
  description?: string;
  membersList?: {
    id: string;
    gamerTag: string;
    role: string;
  }[];
}

export default function UserTeamsPage() {
    const [teams, setTeams] = useState<Team[]>([]);
    const [userTeams, setUserTeams] = useState<Team[]>([]);
    const [games, setGames] = useState<Game[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selectedGameFilter, setSelectedGameFilter] = useState<string>("all");
    
    // Team Details Modal State
    const [selectedTeamId, setSelectedTeamId] = useState<string>();
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const fetchTeams = async () => {
        setIsLoading(true);
        try {
            const [teamsRes, userTeamsRes, gamesRes] = await Promise.all([
                teamsApi.getAll(),
                teamsApi.getMyTeams(),
                gamesApi.getAll()
            ]);

            if (teamsRes.success) {
                setTeams(teamsRes.data || []);
            }

            if (gamesRes.success) {
                setGames(gamesRes.data || []);
            }

            if (userTeamsRes.success) {
                setUserTeams(userTeamsRes.data || []);
            }

        } catch (error) {
            console.error("Failed to fetch teams", error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredTeams = selectedGameFilter === "all"
        ? teams
        : teams.filter((team) => String(team.gameId) === selectedGameFilter);

    useEffect(() => {
        fetchTeams();
    }, []);

    const handleTeamDeleted = (deletedTeamId: string) => {
        setTeams((prevTeams) => prevTeams.filter((team) => String(team.id) !== deletedTeamId));
        setUserTeams((prevTeams) => prevTeams.filter((team) => String(team.id) !== deletedTeamId));
    };

    return (
        <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden flex flex-col font-['Space_Grotesk',sans-serif]">
            <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-1/3 -right-32 h-112 w-md rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.2),rgba(16,185,129,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-2/3 -left-32 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.2),rgba(234,179,8,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />
            
            <div className="relative z-10 flex-1 flex flex-col w-full">
                <TopNav />

                <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-12">
                    
                    <header className="mb-16 border-b border-white/5 pb-10">
                    <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30 mb-4 text-[#f2f0e4]">
                        Platform / Teams
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter m-0">
                        TEAM <span className="font-light italic opacity-20">MANAGEMENT</span>
                    </h1>
                    <p className="text-sm leading-relaxed opacity-50 mt-3 max-w-125">
                        Create your competitive roster or browse existing teams to join.
                        Manage all your team operations from one place.
                    </p>
                </header>

                <section className="mb-8 bg-white/3 border border-white/10 rounded-4xl p-8 relative overflow-hidden">
                    <div className="absolute top-6 right-8 text-[70px] font-black text-white/2">ALL</div>
                    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-6">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30">Browse</div>
                            <h3 className="text-2xl font-bold tracking-tight mb-2">All Teams</h3>
                            <p className="text-sm leading-relaxed text-[#f2f0e4]/60 max-w-2xl">
                                Discover every team on the platform and narrow the list by game before opening a team profile.
                            </p>
                        </div>

                        <div className="min-w-55">
                            <label className="block text-[10px] font-bold tracking-[0.3em] uppercase opacity-30 mb-2">Filter by Game</label>
                            <select
                                value={selectedGameFilter}
                                onChange={(e) => setSelectedGameFilter(e.target.value)}
                                className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors appearance-none"
                            >
                                <option value="all">All games</option>
                                {games.map((game) => (
                                    <option key={game.id} value={game.id}>{game.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="max-h-96 overflow-y-auto pr-2">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                        ) : filteredTeams.length === 0 ? (
                            <div className="w-full py-12 border border-dashed border-white/10 rounded-3xl text-center">
                                <p className="text-xs font-black tracking-[0.15em] uppercase opacity-20">No Teams Found</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredTeams.map((team) => {
                                    const teamGame = games.find((game) => Number(game.id) === Number(team.gameId));

                                    return (
                                        <div
                                            key={team.id}
                                            onClick={() => {
                                                setSelectedTeamId(String(team.id));
                                                setIsDetailsOpen(true);
                                            }}
                                            className="group relative flex flex-col p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-blue-500/30 hover:bg-white/8 transition-all cursor-pointer overflow-hidden"
                                        >
                                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.15),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl pointer-events-none" />

                                            <div className="flex items-center gap-4 relative z-10">
                                                <div className="w-14 h-14 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                                                    {team.logo ? (
                                                        <img src={team.logo} alt={team.tag} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-xl font-black text-white/20 select-none">
                                                            {team.tag.charAt(0).toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <h4 className="font-bold text-[#f2f0e4] text-lg truncate group-hover:text-blue-400 transition-colors">
                                                            {team.name}
                                                        </h4>
                                                        <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase shrink-0 bg-blue-500/10 px-2 py-1 rounded-md">
                                                            [{team.tag}]
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-xs text-white/45 truncate">
                                                        {teamGame?.name ?? "Unknown game"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 pt-4 border-t border-white/8 relative z-10">
                                                <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.18em] text-white/35">
                                                    <span>{team.members} members</span>
                                                    <span>{team.description ? "Description" : "No description"}</span>
                                                </div>

                                                {team.description && (
                                                    <p className="mt-3 text-xs leading-relaxed text-white/55 line-clamp-2">
                                                        {team.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>

                <div className="grid md:grid-cols-2 gap-6">
                    
                    <section className="bg-white/1.5 border border-white/5 rounded-4xl p-10 flex flex-col relative h-120">
                        <div className="absolute top-8 right-10 text-[70px] font-black text-white/2">Rosters</div>                        
                        <div className="mb-8">
                            <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30">Teams</div>
                            <h3 className="text-2xl font-bold tracking-tight mb-2">My Rosters</h3>
                        </div>
                        
                        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2">
                            {isLoading ? (
                                <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                            ) : userTeams.length === 0 ? (
                                <div className="w-full py-12 border border-dashed border-white/10 rounded-3xl text-center">
                                    <p className="text-xs font-black tracking-[0.15em] uppercase opacity-20">No Active Rosters Found</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {userTeams.map((team) => (
                                        <div 
                                            key={team.id}
                                            onClick={() => {
                                                setSelectedTeamId(String(team.id));
                                                setIsDetailsOpen(true);
                                            }}
                                            className="group relative flex flex-col p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-blue-500/30 hover:bg-white/8 transition-all cursor-pointer overflow-hidden"
                                        >
                                            {/* Decorative background glow on hover */}
                                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.15),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl pointer-events-none" />
                                            
                                            <div className="flex items-center gap-4 relative z-10">
                                                {/* Team Logo */}
                                                <div className="w-14 h-14 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                                                    {team.logo ? (
                                                        <img src={team.logo} alt={team.tag} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-xl font-black text-white/20 select-none">
                                                            {team.tag.charAt(0).toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>
                                                
                                                {/* Team Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <h4 className="font-bold text-[#f2f0e4] text-lg truncate group-hover:text-blue-400 transition-colors">
                                                            {team.name}
                                                        </h4>
                                                        <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase shrink-0 bg-blue-500/10 px-2 py-1 rounded-md">
                                                            [{team.tag}]
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="bg-white/3 border border-white/10 rounded-4xl p-10 flex flex-col relative h-120">
                        <div className="absolute top-8 right-10 text-[70px] font-black text-white/2">New team</div>
                        
                        <div className="mb-8">
                            <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30">Teams</div>
                            <h3 className="text-2xl font-bold tracking-tight mb-2">Create New</h3>
                        </div>

                        <div className="flex-1">
                            <p className="text-sm leading-relaxed text-[#f2f0e4]/70">
                                Register a new team on the platform. You will automatically be assigned as the team captain with full management permissions.
                            </p>
                        </div>

                        <button 
                            className="w-full p-5 rounded-2xl bg-[#f2f0e4] text-[#080b0f] border-none cursor-pointer shadow-[0_15px_35px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white text-xs font-black tracking-[0.15em] uppercase"
                            onClick={() => setIsCreateOpen(true)}
                        >
                            Create Team
                        </button>
                    </section>
                </div>
            </main>
            
            <CreateTeamModal 
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onSuccess={fetchTeams}
            />

            <TeamDetailsModal
                teamId={selectedTeamId}
                isOpen={isDetailsOpen}
                onClose={() => {
                    setIsDetailsOpen(false);
                    setTimeout(() => setSelectedTeamId(undefined), 300); // clear after animation
                }}
                onTeamDeleted={handleTeamDeleted}
            />
            </div>
        </div>
    );
}
