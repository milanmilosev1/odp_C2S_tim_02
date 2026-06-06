import { useState } from "react";
import type { Match } from "../../../types/admin/types";
import { ErrorBox, Spinner } from "../../ui/UI";
import type { TeamMaps } from "./MatchTeamIdentity";

export function ScoreModal({
  match,
  teamMaps,
  saving,
  onClose,
  onSave
}: {
  match: Match;
  teamMaps: TeamMaps;
  saving: boolean;
  onClose: () => void;
  onSave: (matchId: number, score: string, winnerId: number) => Promise<void>;
}) {
  const [score, setScore] = useState(match.score || "");
  const [winner, setWinner] = useState<number>(match.winnerId || match.team1Id);
  const [err, setErr] = useState("");

  const handleSave = async () => {
    if (!/^\d+[:\-]\d+$/.test(score)) {
      setErr("Format mora biti X:Y ili X-Y (npr. 2:1)");
      return;
    }

    await onSave(match.id, score, winner);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-[#0f172a] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl space-y-5">
        <div>
          <h3 className="text-xl font-bold text-white">Update Match Result</h3>
          <p className="text-white/40 text-sm mt-1">Match #{match.id} - Round {match.round}</p>
        </div>
        <div className="space-y-3">
          <label className="block text-xs font-bold text-white/30 uppercase tracking-widest">Score (e.g. 2:1)</label>
          <input
            type="text"
            value={score}
            onChange={(e) => { setScore(e.target.value); setErr(""); }}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500 text-sm"
            placeholder="2:1"
          />
        </div>
        <div className="space-y-3">
          <label className="block text-xs font-bold text-white/30 uppercase tracking-widest">Winner</label>
          <div className="grid grid-cols-2 gap-2">
            {[match.team1Id, match.team2Id].map((teamId) => (
              <button
                key={teamId}
                onClick={() => setWinner(teamId)}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all border ${
                  winner === teamId
                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                    : "bg-white/5 border-white/10 text-white/50 hover:border-white/20"
                }`}
              >
                {teamMaps.names[teamId] ?? `Team #${teamId}`}
              </button>
            ))}
          </div>
        </div>
        {err && <ErrorBox message={err} />}
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors text-sm">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors text-sm font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? <Spinner size={14} /> : "Save Result"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function GenerateBracketModal({
  tournamentName,
  context,
  onCancel,
  onSelectWithoutGenerating,
  onGenerate
}: {
  tournamentName?: string;
  context: "manual" | "select";
  onCancel: () => void;
  onSelectWithoutGenerating: () => void;
  onGenerate: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-[#0f172a] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl space-y-5">
        <div>
          <h3 className="text-xl font-bold text-white">Generate Bracket</h3>
          <p className="text-white/40 text-sm mt-1">
            Are you sure you want to generate the bracket for{" "}
            <span className="font-medium">{tournamentName ?? "this tournament"}</span>?
          </p>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors text-sm">
            Cancel
          </button>
          {context === "select" && (
            <button
              onClick={onSelectWithoutGenerating}
              className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors text-sm font-medium"
            >
              Select without generating
            </button>
          )}
          <button onClick={onGenerate} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors text-sm font-medium">
            Generate
          </button>
        </div>
      </div>
    </div>
  );
}
