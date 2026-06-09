import { useNavigate } from "react-router-dom";
import type { Match } from "../../../types/admin/types";
import type { Tournament } from "../../../types/landing/types";
import { BracketDiagram } from "../../landing/BracketDiagram";
import { Spinner, StatusBadge } from "../../ui/UI";
import { TeamIdentity, type TeamMaps } from "./MatchTeamIdentity";

function statusVariant(status?: string): string {
  const normalizedStatus = status?.toLowerCase();
  if (normalizedStatus === "completed") return "completed";
  if (normalizedStatus === "ongoing") return "active";
  return "pending";
}

function fmt(iso?: string) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString(undefined, {
      month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function BracketRound({
  round,
  matches,
  teamMaps,
  canEditMatch,
  onSelect,
  onSchedule,
}: {
  round: number;
  matches: Match[];
  teamMaps: TeamMaps;
  canEditMatch: (match: Match) => boolean;
  onSelect: (match: Match) => void;
  onSchedule: (match: Match) => void;
}) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6">
      <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 text-center">
        Round {round}
      </p>
      {matches.map((match) => {
        const isEditable = canEditMatch(match);
        const scheduledLabel = fmt(match.scheduledAt);

        return (
          <div
            key={match.id}
            className={`w-52 rounded-xl border p-3 space-y-1 transition-all ${
              match.status?.toLowerCase() === "completed"
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-white/[0.08] bg-white/[0.03]"
            }`}
          >
            <div className={`flex items-center gap-2 text-xs font-semibold truncate ${match.winnerId === match.team1Id ? "text-emerald-400" : "text-white/70"}`}>
              <TeamIdentity teamId={match.team1Id} teamMaps={teamMaps} />
            </div>
            <div className="text-center text-[10px] font-bold text-white/30">{match.score || "vs"}</div>
            <div className={`flex items-center gap-2 text-xs font-semibold truncate ${match.winnerId === match.team2Id ? "text-emerald-400" : "text-white/70"}`}>
              <TeamIdentity teamId={match.team2Id} teamMaps={teamMaps} />
            </div>
            <div className="pt-1 flex items-center justify-between gap-2">
              <StatusBadge status={statusVariant(match.status)} />
            </div>
            {scheduledLabel !== "" && (
              <p className="text-[9px] text-indigo-300/70 font-mono pt-0.5">
                🕐 {scheduledLabel}
              </p>
            )}
            <div className="flex gap-1 pt-1">
              <button
                onClick={() => navigate(`/matches/${match.id}`)}
                className="flex-1 text-[9px] font-bold uppercase tracking-wide rounded px-2 py-1 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all cursor-pointer"
              >
                Details
              </button>
              <button
                onClick={() => { if (isEditable) onSelect(match); }}
                disabled={!isEditable}
                className={`flex-1 text-[9px] font-bold uppercase tracking-wide rounded px-2 py-1 transition-all ${
                  isEditable
                    ? "bg-white/5 hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
                    : "bg-white/2 text-white/20 cursor-not-allowed"
                }`}
              >
                {isEditable ? "Score" : "Locked"}
              </button>
              <button
                onClick={() => onSchedule(match)}
                className="flex-1 text-[9px] font-bold uppercase tracking-wide rounded px-2 py-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 transition-all cursor-pointer"
              >
                Schedule
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BracketPanel({
  selectedTournamentId,
  selectedTournament,
  loading,
  matches,
  rounds,
  roundNumbers,
  teamMaps,
  canEditMatch,
  onSelectMatch,
  onScheduleMatch,
  emptyMessage,
}: {
  selectedTournamentId?: number;
  selectedTournament?: Tournament;
  loading: boolean;
  matches: Match[];
  rounds: Record<number, Match[]>;
  roundNumbers: number[];
  teamMaps: TeamMaps;
  canEditMatch: (match: Match) => boolean;
  onSelectMatch: (match: Match) => void;
  onScheduleMatch: (match: Match) => void;
  emptyMessage?: string;
}) {
  return (
    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
      <h3 className="text-lg font-medium text-white mb-2">Tournament Bracket</h3>
      <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
        Click <span className="text-white/70 font-medium">Score</span> to enter a result, or <span className="text-indigo-300 font-medium">Schedule</span> to set the match date/time.
      </p>
      {!selectedTournamentId ? (
        <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
          <p className="text-white/25 text-sm">Select a tournament above to view its bracket.</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center h-48"><Spinner size={24} /></div>
      ) : matches.length === 0 ? (
        <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
          <p className="text-white/25 text-sm">{emptyMessage ?? "No matches yet - generate a bracket first."}</p>
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="mb-6">
            <BracketDiagram
              matches={matches}
              teamCount={selectedTournament?.teamCount}
              getTeamName={(teamId) => teamMaps.tags[teamId] ?? `Team #${teamId}`}
            />
          </div>
          <div className="flex gap-10 min-w-max">
            {roundNumbers.map((round) => (
              <BracketRound
                key={round}
                round={round}
                matches={rounds[round]}
                onSelect={onSelectMatch}
                onSchedule={onScheduleMatch}
                teamMaps={teamMaps}
                canEditMatch={canEditMatch}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
