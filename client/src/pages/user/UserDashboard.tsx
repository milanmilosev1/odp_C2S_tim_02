// src/pages/user/UserDashboard.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, StatCard, Empty, ErrorBox, Spinner } from "../../components/ui/UI";
import { TopNav } from "../../components/layout/TopNav";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { Team } from "../../types/landing/types";

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsError, setTeamsError] = useState("");
  const [isTeamsLoading, setIsTeamsLoading] = useState(true);

  useEffect(() => {
    teamsApi.getAll()
      .then(res => {
        if (res.success) setTeams(res.data ?? []);
        else setTeamsError(res.message || "Failed to load teams");
      })
      .catch(() => setTeamsError("Connection error"))
      .finally(() => setIsTeamsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk','Segoe_UI',sans-serif]">
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-1/3 -right-32 h-112 w-md rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.2),rgba(16,185,129,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-2/3 -left-32 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.2),rgba(234,179,8,0)_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />
      {/* Background Visuals */}
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-125 w-150 rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.07),transparent_70%)] blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-150 w-150 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.07),transparent_70%)] blur-[100px]" />

      <div className="relative z-10">
        <TopNav />

        <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
          
          {/* Naslov poravnat ulevo */}
          <div className="space-y-2 text-left">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase">
              Dashboard
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
              Welcome back,{' '}
              <span className="text-blue-400 italic">
                {user?.gamerTag?.toLowerCase() || 'player'}
              </span>
            </h1>
          </div>

          {/* GORNJI DEO: 2x2 Stats + Upcoming Matches */}
          <div className="grid lg:grid-cols-12 gap-8">
            
            {/* LEVO: 2x2 Mreža za Stats */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <StatCard label="My Teams" value={teams.length} sub="active" />
              <StatCard label="Tournaments" value={0} sub="registered" />
              <StatCard label="Live Matches" value={0} sub="in progress" />
              <StatCard label="Pending Invitations" value={0} sub="action required" />
            </div>

            {/* DESNO: Upcoming Matches */}
            <div className="lg:col-span-4">
              <div className="h-full bg-white/2 border border-white/5 rounded-4xl p-8 backdrop-blur-md flex flex-col min-h-85">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  <h3 className="text-xs font-black tracking-[0.2em] uppercase text-white/80">Upcoming Matches</h3>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-2xl p-6 text-center">
                  <p className="text-[10px] text-[#f2f0e4]/20 font-bold tracking-widest uppercase italic">No matches scheduled</p>
                </div>
              </div>
            </div>
          </div>

          {/* DONJI DEO: Vraćene sekcije My Tournaments i Recent Matches */}
          <div className="space-y-16 pt-8">
            
            {/* 1. MY TEAMS */}
            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">My Teams</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                {isTeamsLoading ? (
                  <div className="flex items-center justify-center py-10"><Spinner size={24} /></div>
                ) : teamsError ? (
                  <ErrorBox message={teamsError} />
                ) : teams.length === 0 ? (
                  <Empty message="No active teams found." />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {teams.map((team) => (
                      <div 
                        key={team.id} 
                        onClick={() => navigate(`/team/${team.id}`)}
                        className="group flex items-center justify-between p-6 rounded-2xl bg-[#0d1117]/50 border border-white/5 hover:border-[#f2f0e4]/20 transition-all cursor-pointer"
                      >
                        <div>
                          <p className="font-bold text-[#f2f0e4] tracking-tight group-hover:text-blue-400 transition-colors">{team.name}</p>
                          <p className="text-[10px] text-blue-400 font-bold tracking-widest uppercase mt-1">{team.tag}</p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-[#f2f0e4] group-hover:text-[#080b0f] transition-all">
                          <span className="text-xs">→</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 2. MY TOURNAMENTS */}
            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">My Tournaments</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-md">
                <Empty message="You are not currently enrolled in any tournaments." />
              </div>
            </section>

            {/* 3. RECENT MATCHES */}
            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">Recent Matches</h2>
                <div className="h-px flex-1 ml-8 bg-white/10"></div>
              </div>
              <div className="bg-linear-to-r from-white/2 to-transparent border border-white/5 rounded-[2.5rem] p-10 backdrop-blur-md">
                <div className="flex flex-col items-center justify-center py-10 space-y-4">
                  <Empty message="No recent match history found." />
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}