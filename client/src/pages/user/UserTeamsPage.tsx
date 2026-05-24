// src/pages/user/UserTeamsPage.tsx

import { useEffect, useState, useMemo } from "react";
import { Empty, Spinner } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";
import { useState, useEffect } from "react";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { CreateTeamModal } from "./CreateTeamModal";
import { TeamDetailsModal } from "./TeamDetailsModal";
import type { Game, Team } from "../../types/landing/types";
import { Spinner } from "../../components/ui/UI";

interface Game {
  id: number;
  name: string;
}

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
    const [games, setGames] = useState<Game[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selectedGameFilter, setSelectedGameFilter] = useState<string>("all");
    
    // Team Details Modal State
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const fetchTeams = async () => {
        setIsLoading(true);
        try {
            const [teamsRes, gamesRes] = await Promise.all([teamsApi.getAll(), gamesApi.getAll()]);

            if (teamsRes.success) {
                setTeams(teamsRes.data || []);
            }

            if (gamesRes.success) {
                setGames(gamesRes.data || []);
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

    try {
      setIsAddingMember(true);
      
      // TODO: Pozovi API za dodavanje novog člana
      // const updatedTeam = await api.addTeamMember(activeModalTeam.id, { gamerTag: newMemberGamerTag.trim(), role: newMemberRole.trim() });
      
      // setMyTeams(prev => prev.map(t => t.id === updatedTeam.id ? updatedTeam : t));
      // setAllTeams(prev => prev.map(t => t.id === updatedTeam.id ? updatedTeam : t));
      // setActiveModalTeam(updatedTeam);

      setNewMemberGamerTag("");
      setNewMemberRole("");
    } catch (error) {
      console.error("Failed to add member:", error);
    } finally {
      setIsAddingMember(false);
    }
  };

  // --- KICK MEMBER ---
  const handleKickMember = async (memberId: string) => {
    if (!activeModalTeam) return;

    try {
      setKickInProgressId(memberId);
      
      // TODO: Pozovi API za uklanjanje člana iz tima
      // const updatedTeam = await api.kickTeamMember(activeModalTeam.id, memberId);
      
      // setMyTeams(prev => prev.map(t => t.id === updatedTeam.id ? updatedTeam : t));
      // setAllTeams(prev => prev.map(t => t.id === updatedTeam.id ? updatedTeam : t));
      // setActiveModalTeam(updatedTeam);
    } catch (error) {
      console.error("Failed to kick member:", error);
    } finally {
      setKickInProgressId(null);
    }
  };

  // --- FILTERS ---
  const filteredAllTeams = useMemo(() => {
    const cleanSearch = searchTerm.toLowerCase().trim();
    return allTeams.filter((team) => {
      const matchesSearch = 
        team.name.toLowerCase().includes(cleanSearch) || 
        team.tag.toLowerCase().includes(cleanSearch);
      
      const matchesGame = filterGame === "all" || team.gameId === Number(filterGame);
      
      return matchesSearch && matchesGame;
    });
  }, [searchTerm, filterGame, allTeams]);

  const gameMap = useMemo(() => new Map(games.map(g => [g.id, g.name])), [games]);

  const getGameNameById = (gameId: number) => {
    return gameMap.get(gameId) || `Game #${gameId}`;
  };

  const selectStyle = "bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-[10px] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none cursor-pointer uppercase tracking-wider transition-all hover:border-white/20";
  const inputStyle = "w-full bg-[#080b0f] border border-white/10 rounded-xl px-5 py-4 text-[11px] tracking-[0.15em] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none transition-all placeholder:text-white/10 uppercase";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#080b0f] flex flex-col items-center justify-center space-y-4">
        <Spinner size={40} />
        <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-white/40">Loading network resources...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk','Segoe_UI',sans-serif]">
      
      {/* Background Matrix Structure */}
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:40px_40px]" 
        aria-hidden="true"
      />

      {/* Ambient Radial Glows */}
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />

      <div className="relative z-10">
        <TopNav />

        <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
          
          <div className="space-y-2 text-left">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase">Teams</p>
            <h1 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
              Manage <span className="text-blue-400 italic">teams</span>
            </h1>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            
            {/* LEFT SIDE: CREATION & MY TEAMS */}
            <div className="lg:col-span-5 flex flex-col space-y-8">
              <div className="space-y-4">
                <h2 className="text-sm font-black tracking-[0.2em] text-white/40 uppercase ml-2">Create team</h2>
                <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                  <form onSubmit={handleCreateTeam} className="space-y-4">
                    <input type="text" required placeholder="TEAM NAME..." className={inputStyle} value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} />
                    <div className="grid grid-cols-2 gap-3">
                      <input type="text" required maxLength={4} placeholder="TAG..." className={inputStyle} value={newTeamTag} onChange={(e) => setNewTeamTag(e.target.value)} />
                      <select 
                        required
                        className="bg-[#080b0f] border border-white/10 rounded-xl px-4 text-[10px] font-bold text-[#f2f0e4] outline-none"
                        value={newTeamGameId}
                        onChange={(e) => setNewTeamGameId(e.target.value)}
                      >
                        <option value="">SELECT GAME...</option>
                        {games.map(g => <option key={g.id} value={g.id}>{g.name.toUpperCase()}</option>)}
                      </select>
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
                                                setSelectedTeamId(team.id);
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
                            ) : teams.length === 0 ? (
                                <div className="w-full py-12 border border-dashed border-white/10 rounded-3xl text-center">
                                    <p className="text-xs font-black tracking-[0.15em] uppercase opacity-20">No Active Rosters Found</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {teams.map((team) => (
                                        <div 
                                            key={team.id}
                                            onClick={() => {
                                                setSelectedTeamId(team.id);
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
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

                    <section className="bg-white/3 border border-white/10 rounded-4xl p-10 flex flex-col relative h-120">
                        <div className="absolute top-8 right-10 text-[70px] font-black text-white/2">New team</div>
                        
                        <div className="mb-8">
                            <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30">Teams</div>
                            <h3 className="text-2xl font-bold tracking-tight mb-2">Create New</h3>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* --- DETAIL MODAL --- */}
      {activeModalTeam !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xl bg-black/60">
          <div className="absolute inset-0" onClick={() => setActiveModalTeam(null)} />
          
          <div className="relative w-full max-w-xl bg-[#0d1117] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <button 
              onClick={() => setActiveModalTeam(null)}
              className="absolute top-6 right-6 font-mono text-[10px] font-bold tracking-widest text-white/40 hover:text-white uppercase bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 z-20"
            >
              Close [×]
            </button>

            <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar pt-4 flex-1">
              
              {/* HEADER CONTAINER */}
              <div className="flex flex-col space-y-3">
                <div>
                  <span className="text-[9px] font-black bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded text-blue-400 uppercase tracking-widest">
                    {getGameNameById(activeModalTeam.gameId)}
                  </span>
                </div>

                {activeModalTeam.isCaptain ? (
                  <div className="flex gap-2 w-full pt-1">
                    <input 
                      type="text" 
                      maxLength={4}
                      className="w-20 bg-[#080b0f] border border-white/10 rounded-xl px-3 py-3 text-[11px] font-bold font-mono text-blue-400 text-center focus:border-blue-500/50 outline-none uppercase"
                      value={editTag}
                      onChange={(e) => setEditTag(e.target.value)}
                    />
                    <input 
                      type="text" 
                      className="flex-1 bg-[#080b0f] border border-white/10 rounded-xl px-4 py-3 text-[11px] font-bold text-[#f2f0e4] focus:border-blue-500/50 outline-none uppercase tracking-wide"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                    <button 
                      onClick={handleUpdateTeamMeta}
                      disabled={isUpdatingMeta || (editName.trim() === activeModalTeam.name && editTag.trim().toUpperCase() === activeModalTeam.tag)}
                      className="bg-[#f2f0e4] text-[#080b0f] px-5 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-white transition-all disabled:opacity-20"
                    >
                      {isUpdatingMeta ? "..." : "Save"}
                    </button>
                  </div>
                ) : (
                  <h2 className="text-2xl font-black uppercase tracking-tight">
                    <span className="text-white/30 font-mono font-medium">[{activeModalTeam.tag}]</span> {activeModalTeam.name}
                  </h2>
                )}
              </div>

              <div className="h-px bg-white/5" />

              {/* ROSTER MANAGEMENT */}
              <div className="space-y-3">
                <p className="text-[9px] font-bold tracking-widest text-white/30 uppercase">
                  Active Roster ({activeModalTeam.membersList?.length || 0})
                </p>
                
                {!activeModalTeam.membersList || activeModalTeam.membersList.length === 0 ? (
                  <p className="text-xs text-white/20 italic">Roster is empty.</p>
                ) : (
                  <div className="space-y-2">
                    {activeModalTeam.membersList.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-white/2 border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]" />
                          <span className="font-bold text-sm tracking-wide text-[#f2f0e4]">{member.gamerTag}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono uppercase bg-white/5 px-2 py-1 rounded text-white/40 tracking-wider">
                            {member.role}
                          </span>
                          
                          {activeModalTeam.isCaptain && 
                           !member.role.toLowerCase().includes("captain") && 
                           !member.role.toLowerCase().includes("owner") && (
                            <button 
                              disabled={kickInProgressId === member.id}
                              onClick={() => handleKickMember(member.id)}
                              className="text-white/40 hover:text-rose-400 w-5 h-5 flex items-center justify-center text-sm font-mono transition-colors disabled:opacity-20"
                            >
                              {kickInProgressId === member.id ? "..." : "×"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RECRUITMENT FORM FOR CAPTAINS */}
              {activeModalTeam.isCaptain && (
                <div className="pt-4 border-t border-white/5 space-y-2">
                  <p className="text-[9px] font-bold tracking-widest text-white/30 uppercase">Recruitment</p>
                  <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input 
                      type="text" 
                      placeholder="GAMERTAG..." 
                      required
                      className="bg-[#080b0f] border border-white/10 rounded-xl px-4 py-3 text-[10px] font-bold text-white outline-none focus:border-blue-500/50 uppercase"
                      value={newMemberGamerTag}
                      onChange={(e) => setNewMemberGamerTag(e.target.value)}
                    />
                    <input 
                      type="text" 
                      placeholder="ROLE..." 
                      required
                      className="bg-[#080b0f] border border-white/10 rounded-xl px-4 py-3 text-[10px] font-bold text-white outline-none focus:border-blue-500/50 uppercase"
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value)}
                    />
                    <button 
                      type="submit"
                      disabled={isAddingMember}
                      className="border border-white/10 text-white font-bold uppercase text-[10px] tracking-widest rounded-xl py-3 hover:bg-white/5 transition-colors disabled:opacity-20"
                    >
                      {isAddingMember ? "..." : "+ Add"}
                    </button>
                  </form>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}