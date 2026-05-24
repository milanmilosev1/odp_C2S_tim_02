// src/pages/user/UserTeamsPage.tsx

import { useEffect, useState, useMemo } from "react";
import { Empty, Spinner } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";
import { useState, useEffect } from "react";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { CreateTeamModal } from "./CreateTeamModal";
import { TeamDetailsModal } from "./TeamDetailsModal";
import type { Team } from "../../types/landing/types";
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
  // --- DATA STATE ---
  const [games, setGames] = useState<Game[]>([]);
  const [myTeams, setMyTeams] = useState<TeamDetails[]>([]);
  const [allTeams, setAllTeams] = useState<TeamDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- FILTER STATE ---
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGame, setFilterGame] = useState<string>("all");

  // --- CREATE TEAM STATE ---
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamTag, setNewTeamTag] = useState("");
  const [newTeamGameId, setNewTeamGameId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- MODAL STATE ---
  const [activeModalTeam, setActiveModalTeam] = useState<TeamDetails | null>(null);
  const [editName, setEditName] = useState("");
  const [editTag, setEditTag] = useState("");
  const [isUpdatingMeta, setIsUpdatingMeta] = useState(false);
  
  // --- MODAL RECRUITMENT STATE ---
  const [newMemberGamerTag, setNewMemberGamerTag] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("");
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [kickInProgressId, setKickInProgressId] = useState<string | null>(null);

  // --- INITIAL FETCH ---
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoading(true);
        // TODO: Pozovi API rute za igre i timove
        // const gamesResponse = await api.getGames();
        // const teamsResponse = await api.getTeams();
        // setGames(gamesResponse);
        // setAllTeams(teamsResponse);
        // setMyTeams(teamsResponse.filter(t => t.isCaptain));
      } catch (error) {
        console.error("Failed to load initial teams data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // --- OPEN MODAL ---
  const handleOpenModal = (team: TeamDetails) => {
    setActiveModalTeam(team);
    setEditName(team.name);
    setEditTag(team.tag);
    setNewMemberGamerTag("");
    setNewMemberRole("");
  };

  // --- CREATE TEAM ---
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newTeamTag.trim() || !newTeamGameId) return;

    try {
      setIsSubmitting(true);
      
      // TODO: Konstuiši objekat za slanje i pozovi API
      // const newTeamData = { name: newTeamName.trim(), tag: newTeamTag.trim().toUpperCase(), gameId: Number(newTeamGameId) };
      // const createdTeam = await api.createTeam(newTeamData);
      
      // Nakon uspešnog kreiranja ažuriraj lokalni state ili ponovo povuci podatke sa servera
      // setAllTeams(prev => [...prev, createdTeam]);
      // setMyTeams(prev => [...prev, createdTeam]);

      setNewTeamName("");
      setNewTeamTag("");
      setNewTeamGameId("");
    } catch (error) {
      console.error("Failed to create team:", error);
    } {
      setIsSubmitting(false);
    }
  };

  // --- UPDATE TEAM META (Name & Tag) ---
  const handleUpdateTeamMeta = async () => {
    if (!activeModalTeam || !editName.trim() || !editTag.trim()) return;

    try {
      setIsUpdatingMeta(true);
      
      // TODO: Pozovi API za izmenu osnovnih podataka o timu
      // const updatedTeam = await api.updateTeam(activeModalTeam.id, { name: editName.trim(), tag: editTag.trim().toUpperCase() });
      
      // Update state-ova nakon uspešnog API poziva
      // const updateState = (prev: TeamDetails[]) => prev.map(t => t.id === updatedTeam.id ? updatedTeam : t);
      // setMyTeams(updateState);
      // setAllTeams(updateState);
      // setActiveModalTeam(updatedTeam);
    } catch (error) {
      console.error("Failed to update team metadata:", error);
    } finally {
      setIsUpdatingMeta(false);
    }
  };

  // --- ADD MEMBER ---
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalTeam || !newMemberGamerTag.trim() || !newMemberRole.trim()) return;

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
                    <button type="submit" disabled={isSubmitting} className="w-full bg-[#f2f0e4] text-[#080b0f] py-4 rounded-xl text-[11px] font-black tracking-[0.2em] uppercase hover:bg-white transition-all disabled:opacity-20">
                      {isSubmitting ? "Sending..." : "Create Team"}
                    </button>
                  </form>
                </div>
              </div>

              {/* My Teams Section */}
              <div className="space-y-4 flex-1 flex flex-col">
                <h2 className="text-sm font-black tracking-[0.2em] text-white/40 uppercase ml-2">My teams</h2>
                <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-6 backdrop-blur-md flex-1">
                  {myTeams.length === 0 ? (
                    <Empty message="You are not a member of any team." />
                  ) : (
                    <div className="space-y-3">
                      {myTeams.map(team => (
                        <div 
                          key={team.id} 
                          onClick={() => handleOpenModal(team)}
                          className="p-4 rounded-xl bg-[#0d1117]/60 border border-white/5 flex justify-between items-center cursor-pointer hover:border-blue-500/30 hover:bg-[#0d1117]/80 transition-all group"
                        >
                          <div>
                            <h4 className="font-bold text-base group-hover:text-blue-400 transition-colors">
                              <span className="text-blue-400 font-mono mr-1">[{team.tag}]</span> {team.name}
                            </h4>
                            <p className="text-[10px] text-white/40 uppercase tracking-wider mt-0.5">{getGameNameById(team.gameId)}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-widest bg-white/5 text-white/60">
                              {team.isCaptain ? "Captain" : "Member"}
                            </span>
                            <p className="text-[10px] text-white/30 font-medium mt-1">{team.memberCount} Players</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT SIDE: GLOBAL DIRECTORY */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-6">
                  <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">All teams</h2>
                  <select className={selectStyle} value={filterGame} onChange={(e) => setFilterGame(e.target.value)}>
                    <option value="all">ALL GAMES</option>
                    {games.map(g => <option key={g.id} value={g.id}>{g.name.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>

              <div className="bg-gradient-to-r from-white/2 to-transparent border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md flex-1">
                <input 
                  type="text"
                  placeholder="SEARCH BY NAME..."
                  className="w-full bg-[#0d1117]/50 border border-white/10 rounded-xl px-5 py-4 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] outline-none mb-6"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {filteredAllTeams.length === 0 ? (
                  <Empty message="No teams found matching your criteria." />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {filteredAllTeams.map((team) => (
                      <div 
                        key={team.id} 
                        onClick={() => handleOpenModal(team)}
                        className="p-5 rounded-2xl bg-[#0d1117]/30 border border-white/5 hover:border-blue-500/30 hover:bg-[#0d1117]/50 cursor-pointer transition-all flex flex-col justify-between space-y-4 group"
                      >
                        <div>
                          <p className="text-blue-400 text-[9px] font-black tracking-widest uppercase">{getGameNameById(team.gameId)}</p>
                          <h3 className="text-lg font-black uppercase tracking-tight mt-1 group-hover:text-blue-400 transition-colors">
                            <span className="text-white/40 font-mono font-medium mr-1">[{team.tag}]</span> {team.name}
                          </h3>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-white/5">
                          <span className="text-[10px] text-white/30 font-medium">{team.memberCount} REGISTERED</span>
                          <span className="text-[9px] text-blue-400 font-bold tracking-tight">#{team.id}</span>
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