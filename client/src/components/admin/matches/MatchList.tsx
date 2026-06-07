import type { Match } from "../../../types/admin/types";
import { StatusBadge } from "../../ui/UI";
import { TeamIdentity, type TeamMaps } from "./MatchTeamIdentity";

function statusVariant(status?: string): string {
  const normalizedStatus = status?.toLowerCase();
  if (normalizedStatus === "completed") return "completed";
  if (normalizedStatus === "ongoing") return "active";
  return "pending";
}

function formatMatchDate(iso: string): string {
  if (!iso) return "-";

  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function MatchList({
  matches,
  teamMaps,
  canEditMatch,
  onSelectMatch
}: {
  matches: Match[];
  teamMaps: TeamMaps;
  canEditMatch: (match: Match) => boolean;
  onSelectMatch: (match: Match) => void;
}) {
  if (matches.length === 0) return <></>;

  return (
    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
      <h3 className="text-base font-medium text-white mb-4">All Matches</h3>
      <div className="grid gap-3">
        {matches.map((match) => {
          const isEditable = canEditMatch(match);

          return (
            <div
              key={match.id}
              onClick={() => {
                if (isEditable) onSelectMatch(match);
              }}
              className={`p-4 bg-white/[0.03] border border-white/[0.08] rounded-xl flex justify-between items-center transition-colors ${
                isEditable ? "cursor-pointer hover:border-white/[0.15]" : "cursor-not-allowed opacity-55"
              }`}
            >
              <div>
                <p className="text-white font-medium text-sm">
                  Match #{match.id} - Round {match.round}
                </p>
                <div className="text-white/40 text-xs mt-0.5 flex items-center gap-2">
                  <TeamIdentity teamId={match.team1Id} teamMaps={teamMaps} />
                  <span className="mx-2 text-white/30">vs</span>
                  <TeamIdentity teamId={match.team2Id} teamMaps={teamMaps} />
                </div>
                {match.scheduledAt && (
                  <p className="text-white/25 text-xs mt-0.5">
                    Scheduled: {formatMatchDate(match.scheduledAt)}
                  </p>
                )}
                {!isEditable && (
                  <p className="text-white/25 text-xs mt-1 uppercase tracking-wide">
                    Locked after advancement
                  </p>
                )}
              </div>
              <div className="text-right flex flex-col items-end gap-2">
                <StatusBadge status={statusVariant(match.status)} />
                <p className="text-white font-bold text-sm">{match.score || "-"}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
