import { useState } from "react";
import { PageHeader } from "../../components/ui/UI";
import type { Match } from "../../types/admin/types";

const mockMatches: Match[] = [
  {
    id: 1,
    tournamentId: 1,
    team1Id: 101,
    team2Id: 102,
    winnerId: 0,
    score: "0-0",
    round: 1,
    status: "Upcoming",
    scheduledAt: "2026-05-15T18:00:00Z",
    playedAt: "",
    createdAt: "2026-05-10T12:00:00Z"
  },
  {
    id: 2,
    tournamentId: 1,
    team1Id: 103,
    team2Id: 104,
    winnerId: 103,
    score: "2-1",
    round: 1,
    status: "Completed",
    scheduledAt: "2026-05-12T18:00:00Z",
    playedAt: "2026-05-12T20:00:00Z",
    createdAt: "2026-05-10T12:00:00Z"
  }
];

export default function AdminMatchesPage() {
  const [matches, setMatches] = useState<Match[]>(mockMatches);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [newScore, setNewScore] = useState("");

  const handleMatchClick = (match: Match) => {
    setSelectedMatch(match);
    setNewScore(match.score);
  };

  const handleScoreUpdate = () => {
    if (selectedMatch) {
      setMatches(prev => prev.map(m => m.id === selectedMatch.id ? { ...m, score: newScore, status: "Completed" } : m));
      setSelectedMatch(null);
    }
  };

  return (
    <div className="space-y-8 relative">
      <div className="flex justify-between items-start">
        <PageHeader eyebrow="Admin" title="Matches & Schedules" />
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium">
          Generate Schedule
        </button>
      </div>

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
        <h3 className="text-lg font-medium text-white mb-2">Tournament Brackets</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          Generate match schedules, input match results, and push winners to the next round.
        </p>
        
        {/* TODO: Add Brackets UI and Result Input Forms */}
        {matches.length === 0 ? (
          <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
            <p className="text-white/30 text-sm">No matches scheduled yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {matches.map(match => (
              <div 
                key={match.id} 
                onClick={() => handleMatchClick(match)}
                className="p-4 bg-white/5 border border-white/10 rounded-lg flex justify-between items-center cursor-pointer hover:bg-white/10 transition-colors"
              >
                <div>
                  <p className="text-white font-medium">Match #{match.id} - Round {match.round}</p>
                  <p className="text-sm text-white/50">Team {match.team1Id} vs Team {match.team2Id}</p>
                  <p className="text-xs text-white/40">Scheduled: {new Date(match.scheduledAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 text-xs rounded-full ${match.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {match.status}
                  </span>
                  <p className="text-white mt-2 font-bold">{match.score}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedMatch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#0f172a] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-xl">
            <h3 className="text-xl font-bold text-white mb-4">Update Score</h3>
            <p className="text-white/60 mb-4 text-sm">
              Match #{selectedMatch.id} (Team {selectedMatch.team1Id} vs Team {selectedMatch.team2Id})
            </p>
            <input 
              type="text" 
              value={newScore}
              onChange={(e) => setNewScore(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white mb-6 focus:outline-none focus:border-cyan-500"
              placeholder="e.g. 2-1"
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setSelectedMatch(null)}
                className="px-4 py-2 rounded-lg text-white/70 hover:bg-white/10 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleScoreUpdate}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors text-sm font-medium"
              >
                Save Score
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}