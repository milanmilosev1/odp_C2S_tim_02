import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { PageHeader, Spinner, ErrorBox, SuccessBox, StatusBadge } from "../../components/ui/UI";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { readItem } from "../../helpers/local_storage";
import type { Tournament } from "../../types/landing/types";
import type { Match } from "../../types/admin/types";

const MATCHES_BASE = import.meta.env.VITE_API_URL + "/matches";
const TEAMS_BASE = import.meta.env.VITE_API_URL + "/teams";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

function statusVariant(status: string): string {
  const s = status?.toLowerCase();
  if (s === "completed") return "completed";
  if (s === "ongoing")   return "active";
  return "pending";
}

function fmt(iso: string) {
  if (!iso) return "—";
  try { return new Date(iso).toLocaleString(); } catch { return iso; }
}

function BracketRound({ round, matches, onSelect, teamNames }: {
  round: number;
  matches: Match[];
  onSelect: (m: Match) => void;
  teamNames: Record<number, string>;
}) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 text-center">Round {round}</p>
      {matches.map((m) => (
        <div
          key={m.id}
          onClick={() => onSelect(m)}
          className={`cursor-pointer w-52 rounded-xl border p-3 space-y-1 transition-all hover:border-white/20 ${
            m.status?.toLowerCase() === "completed"
              ? "border-emerald-500/30 bg-emerald-500/5"
              : "border-white/[0.08] bg-white/[0.03]"
          }`}
        >
          <div className={`text-xs font-semibold truncate ${m.winnerId === m.team1Id ? "text-emerald-400" : "text-white/70"}`}>
            {teamNames[m.team1Id] ?? `Team #${m.team1Id}`}
          </div>
          <div className="text-center text-[10px] font-bold text-white/30">{m.score || "vs"}</div>
          <div className={`text-xs font-semibold truncate ${m.winnerId === m.team2Id ? "text-emerald-400" : "text-white/70"}`}>
            {teamNames[m.team2Id] ?? `Team #${m.team2Id}`}
          </div>
          <div className="pt-1">
            <StatusBadge status={statusVariant(m.status)} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ScoreModal({
  match, onClose, onSave, saving, teamNames,
}: {
  match: Match;
  onClose: () => void;
  onSave: (matchId: number, score: string, winnerId: number) => Promise<void>;
  saving: boolean;
  teamNames: Record<number, string>;
}) {
  const [score, setScore]   = useState(match.score || "");
  const [winner, setWinner] = useState<number>(match.winnerId || match.team1Id);
  const [err, setErr]       = useState("");

  const handleSave = async () => {
    if (!/^\d+[:\-]\d+$/.test(score)) { setErr("Format mora biti X:Y ili X-Y (npr. 2:1)"); return; }
    await onSave(match.id, score, winner);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-[#0f172a] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl space-y-5">
        <div>
          <h3 className="text-xl font-bold text-white">Update Match Result</h3>
          <p className="text-white/40 text-sm mt-1">Match #{match.id} · Round {match.round}</p>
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
                {teamNames[teamId] ?? `Team #${teamId}`}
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

export default function AdminMatchesPage() {
  const [tournaments,   setTournaments]   = useState<Tournament[]>([]);
  const [selectedTId,   setSelectedTId]   = useState<number | null>(null);
  const [matches,       setMatches]       = useState<Match[]>([]);
  const [teamNames,     setTeamNames]     = useState<Record<number, string>>({});
  const [loadingT,      setLoadingT]      = useState(true);
  const [loadingM,      setLoadingM]      = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [saving,        setSaving]        = useState(false);
  const [error,         setError]         = useState("");
  const [success,       setSuccess]       = useState("");

  useEffect(() => {
    tournametsApi.getAll()
      .then((res) => { if (res.success) setTournaments(res.data ?? []); })
      .finally(() => setLoadingT(false));
  }, []);

  const resolveTeamNames = useCallback(async (matchList: Match[]) => {
    const ids = [...new Set([
      ...matchList.map(m => m.team1Id),
      ...matchList.map(m => m.team2Id),
    ].filter(Boolean))];

    const resolved: Record<number, string> = {};
    await Promise.allSettled(
      ids.map(async (id) => {
        try {
          const res = await axios.get<{ success: boolean; data: { name: string } }>(
            `${TEAMS_BASE}/${id}`,
            { headers: authHeader() }
          );
          if (res.data.success && res.data.data?.name) {
            resolved[id] = res.data.data.name;
          }
        } catch {
          // leave as Team #id
        }
      })
    );
    setTeamNames(prev => ({ ...prev, ...resolved }));
  }, []);

  const loadMatches = useCallback(async (tid: number) => {
    setLoadingM(true);
    setError("");
    try {
      const res = await axios.get<{ success: boolean; data: Match[]; message?: string }>(
        `${MATCHES_BASE}/tournament/${tid}`,
        { headers: authHeader() }
      );
      if (res.data.success) {
        const list = res.data.data ?? [];
        setMatches(list);
        void resolveTeamNames(list);
      } else {
        setError(res.data.message || "Failed to load matches");
      }
    } catch (e) {
      setError(axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? "Server error" : "Connection error");
    } finally {
      setLoadingM(false);
    }
  }, [resolveTeamNames]);

  const handleSelectTournament = (id: number) => {
    setSelectedTId(id);
    setMatches([]);
    setTeamNames({});
    loadMatches(id);
  };

  const handleGenerateBracket = async () => {
    if (!selectedTId) return;
    setError(""); setSuccess("");
    const res = await tournametsApi.generateBracket(selectedTId);
    if (res.success) {
      setSuccess("Bracket generated!");
      loadMatches(selectedTId);
      setTimeout(() => setSuccess(""), 3000);
    } else {
      setError(res.message || "Failed to generate bracket");
    }
  };

  const handleSaveScore = async (matchId: number, score: string, winnerId: number) => {
    setSaving(true);
    setError(""); setSuccess("");
    try {
      const res = await axios.patch<{ success: boolean; message?: string }>(
        `${MATCHES_BASE}/${matchId}/result`,
        { score, winnerId },
        { headers: authHeader() }
      );
      if (res.data.success) {
        setSuccess("Score saved successfully!");
        setSelectedMatch(null);
        if (selectedTId) loadMatches(selectedTId);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(res.data.message || "Failed to save score");
      }
    } catch (e) {
      setError(axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? "Server error" : "Connection error");
    } finally {
      setSaving(false);
    }
  };

  const rounds = matches.reduce<Record<number, Match[]>>((acc, m) => {
    (acc[m.round] = acc[m.round] ?? []).push(m);
    return acc;
  }, {});
  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-8 relative">
      <div className="flex justify-between items-start">
        <PageHeader eyebrow="Admin" title="Matches & Schedules" />
        <button
          onClick={handleGenerateBracket}
          disabled={!selectedTId || loadingM}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium"
        >
          ⚡ Generate Bracket
        </button>
      </div>

      {error   && <ErrorBox message={error} />}
      {success && <SuccessBox message={success} />}

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
        <label className="block text-xs font-bold text-white/30 uppercase tracking-widest mb-3">Select Tournament</label>
        {loadingT ? (
          <Spinner size={16} />
        ) : (
          <div className="flex flex-wrap gap-2">
            {tournaments.map((t) => (
              <button
                key={t.id}
                onClick={() => handleSelectTournament(Number(t.id))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                  selectedTId === Number(t.id)
                    ? "bg-blue-500/20 border-blue-500/40 text-blue-300"
                    : "border-white/10 text-white/50 hover:border-white/20 hover:text-white bg-white/[0.03]"
                }`}
              >
                {t.name}
              </button>
            ))}
            {tournaments.length === 0 && <p className="text-white/25 text-sm italic">No tournaments available.</p>}
          </div>
        )}
      </div>

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
        <h3 className="text-lg font-medium text-white mb-2">Tournament Bracket</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          Click a match to input the result. Winners advance automatically.
        </p>
        {!selectedTId ? (
          <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
            <p className="text-white/25 text-sm">Select a tournament above to view its bracket.</p>
          </div>
        ) : loadingM ? (
          <div className="flex items-center justify-center h-48"><Spinner size={24} /></div>
        ) : matches.length === 0 ? (
          <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
            <p className="text-white/25 text-sm">No matches yet — generate a bracket first.</p>
          </div>
        ) : (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-10 min-w-max">
              {roundNumbers.map((r) => (
                <BracketRound
                  key={r}
                  round={r}
                  matches={rounds[r]}
                  onSelect={setSelectedMatch}
                  teamNames={teamNames}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {matches.length > 0 && (
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
          <h3 className="text-base font-medium text-white mb-4">All Matches</h3>
          <div className="grid gap-3">
            {matches.map((m) => (
              <div
                key={m.id}
                onClick={() => setSelectedMatch(m)}
                className="p-4 bg-white/[0.03] border border-white/[0.08] rounded-xl flex justify-between items-center cursor-pointer hover:border-white/[0.15] transition-colors"
              >
                <div>
                  <p className="text-white font-medium text-sm">Match #{m.id} — Round {m.round}</p>
                  <p className="text-white/40 text-xs mt-0.5">
                    {teamNames[m.team1Id] ?? `Team #${m.team1Id}`} vs {teamNames[m.team2Id] ?? `Team #${m.team2Id}`}
                  </p>
                  {m.scheduledAt && <p className="text-white/25 text-xs mt-0.5">Scheduled: {fmt(m.scheduledAt)}</p>}
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <StatusBadge status={statusVariant(m.status)} />
                  <p className="text-white font-bold text-sm">{m.score || "—"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedMatch && (
        <ScoreModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
          onSave={handleSaveScore}
          saving={saving}
          teamNames={teamNames}
        />
      )}
    </div>
  );
}
