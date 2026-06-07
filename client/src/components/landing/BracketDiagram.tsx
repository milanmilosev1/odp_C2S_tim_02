import type { Match } from "../../types/admin/types";

type BracketDiagramProps = {
  className?: string;
  teamNames?: string[];
  teamCount?: number;
  matches?: Match[];
  getTeamName?: (teamId: number) => string;
};

const DEFAULT_TEAM_COUNT = 8;
const CARD_HEIGHT = 56;
const CARD_WIDTH = 220;
const COLUMN_GAP = 80;
const ROW_GAP = 24;

const buildRoundPositions = (rounds: number) => {
  const totalSlots = 2 ** rounds;
  const baseMatches = totalSlots / 2;
  const positions: number[][] = [];
  const basePositions = Array.from({ length: baseMatches }, (_, index) => index * (CARD_HEIGHT + ROW_GAP));
  positions.push(basePositions);

  for (let round = 1; round < rounds; round += 1) {
    const prev = positions[round - 1];
    const next: number[] = [];
    for (let matchIndex = 0; matchIndex < prev.length; matchIndex += 2) {
      const topA = prev[matchIndex];
      const topB = prev[matchIndex + 1];
      next.push((topA + topB) / 2);
    }
    positions.push(next);
  }

  return positions;
};

const buildRoundLabels = (rounds: number) => {
  if (rounds === 1) return ["Final"];
  return Array.from({ length: rounds }, (_, roundIndex) => {
    if (roundIndex === rounds - 1) return "Final";
    if (roundIndex === rounds - 2) return "Semifinal";
    return `Round ${roundIndex + 1}`;
  });
};

export function BracketDiagram({ className, teamNames, teamCount, matches, getTeamName }: BracketDiagramProps) {
  const realMatches = matches ?? [];

  if (realMatches.length > 0) {
    const rounds = realMatches.reduce<Record<number, Match[]>>((acc, match) => {
      (acc[match.round] = acc[match.round] ?? []).push(match);
      return acc;
    }, {});
    const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
    const maxRound = Math.max(...roundNumbers);
    const roundLabels = buildRoundLabels(maxRound);
    const positions = buildRoundPositions(maxRound);
    const layoutWidth = maxRound * CARD_WIDTH + (maxRound - 1) * COLUMN_GAP;
    const layoutHeight = positions[0][positions[0].length - 1] + CARD_HEIGHT;
    const columnLefts = Array.from({ length: maxRound }, (_, index) => index * (CARD_WIDTH + COLUMN_GAP));
    const nameForTeam = getTeamName ?? ((teamId: number) => `Team #${teamId}`);

    return (
      <div className={`rounded-[32px] border border-white/10 bg-white/5 p-6 ${className ?? ""}`}>
        <div className="md:hidden space-y-4">
          {roundNumbers.map((round) => (
            <div key={round} className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/35">
                {roundLabels[round - 1] ?? `Round ${round}`}
              </p>
              {(rounds[round] ?? []).map((match) => (
                <div key={match.id} className="rounded-2xl border border-white/10 bg-[#10151c] px-4 py-3 text-sm">
                  {`${nameForTeam(match.team1Id)} vs ${nameForTeam(match.team2Id)}`}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="relative hidden md:block overflow-x-auto">
          <div style={{ width: `${layoutWidth}px`, height: `${layoutHeight}px` }} className="relative">
            <svg
              className="absolute inset-0"
              viewBox={`0 0 ${layoutWidth} ${layoutHeight}`}
              preserveAspectRatio="none"
              aria-hidden
            >
              <g stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none">
                {positions.slice(0, -1).flatMap((roundPositions, roundIndex) => {
                  const nextRound = roundIndex + 2;
                  const nextPositions = positions[roundIndex + 1];
                  const xStart = columnLefts[roundIndex] + CARD_WIDTH;
                  const xMid = xStart + COLUMN_GAP / 2;
                  const xEnd = columnLefts[roundIndex + 1];

                  if (!rounds[nextRound]?.length) return [];

                  return nextPositions.flatMap((nextTop, pairIndex) => {
                    const topA = roundPositions[pairIndex * 2];
                    const topB = roundPositions[pairIndex * 2 + 1];

                    if (topA === undefined || topB === undefined) return [];

                    const yA = topA + CARD_HEIGHT / 2;
                    const yB = topB + CARD_HEIGHT / 2;
                    const yNext = nextTop + CARD_HEIGHT / 2;

                    return [
                      <line key={`hA-${roundIndex}-${pairIndex}`} x1={xStart} y1={yA} x2={xMid} y2={yA} />,
                      <line key={`hB-${roundIndex}-${pairIndex}`} x1={xStart} y1={yB} x2={xMid} y2={yB} />,
                      <line key={`v-${roundIndex}-${pairIndex}`} x1={xMid} y1={yA} x2={xMid} y2={yB} />,
                      <line key={`hN-${roundIndex}-${pairIndex}`} x1={xMid} y1={yNext} x2={xEnd} y2={yNext} />,
                    ];
                  });
                })}
              </g>
            </svg>

            {roundNumbers.flatMap((round) => {
              const roundMatches = [...(rounds[round] ?? [])].sort((a, b) => a.id - b.id);
              const roundIndex = round - 1;

              return roundMatches.map((match, matchIndex) => {
                const top = positions[roundIndex]?.[matchIndex];
                if (top === undefined) return <></>;

                const isFinal = round === maxRound;
                const cardLabel = `${nameForTeam(match.team1Id)} vs ${nameForTeam(match.team2Id)}`;

                return (
                  <div
                    key={match.id}
                    style={{
                      left: `${columnLefts[roundIndex]}px`,
                      top: `${top}px`,
                      width: `${CARD_WIDTH}px`,
                      height: `${CARD_HEIGHT}px`,
                    }}
                    title={cardLabel}
                    className={`absolute rounded-2xl border border-white/10 px-4 py-3 text-sm flex items-center justify-center text-center ${
                      isFinal ? "bg-[#f6f2e8] text-[#0b0f14] font-semibold" : "bg-[#10151c] text-white/90"
                    }`}
                  >
                    <span className="truncate w-full">{cardLabel}</span>
                  </div>
                );
              });
            })}
          </div>
        </div>
      </div>
    );
  }

  const totalTeams = Math.max(2, teamNames?.length ?? teamCount ?? DEFAULT_TEAM_COUNT);
  const rounds = Math.max(1, Math.ceil(Math.log2(totalTeams)));
  const totalSlots = 2 ** rounds;
  const roundLabels = buildRoundLabels(rounds);
  const positions = buildRoundPositions(rounds);
  const layoutWidth = rounds * CARD_WIDTH + (rounds - 1) * COLUMN_GAP;
  const layoutHeight = positions[0][positions[0].length - 1] + CARD_HEIGHT;
  const columnLefts = Array.from({ length: rounds }, (_, index) => index * (CARD_WIDTH + COLUMN_GAP));

  const slots = Array.from({ length: totalSlots }, (_, index) => {
    if (teamNames && teamNames[index]) return teamNames[index];
    return index < totalTeams ? `Team ${index + 1}` : "TBD";
  });

  const firstRoundLabels = Array.from({ length: positions[0].length }, (_, matchIndex) => {
    const slotA = slots[matchIndex * 2] ?? "TBD";
    const slotB = slots[matchIndex * 2 + 1] ?? "TBD";
    return `${slotA} vs ${slotB}`;
  });

  return (
    <div className={`rounded-[32px] border border-white/10 bg-white/5 p-6 ${className ?? ""}`}>
      <div className="md:hidden space-y-4">
        {roundLabels.map((label) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-[#10151c] px-4 py-3 text-sm">
            {label} - Match slots pending
          </div>
        ))}
      </div>

      <div className="relative hidden md:block overflow-x-auto">
        <div style={{ width: `${layoutWidth}px`, height: `${layoutHeight}px` }} className="relative">
          <svg
            className="absolute inset-0"
            viewBox={`0 0 ${layoutWidth} ${layoutHeight}`}
            preserveAspectRatio="none"
            aria-hidden
          >
            <g stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none">
              {positions.slice(0, -1).flatMap((roundPositions, roundIndex) => {
                const nextPositions = positions[roundIndex + 1];
                const xStart = columnLefts[roundIndex] + CARD_WIDTH;
                const xMid = xStart + COLUMN_GAP / 2;
                const xEnd = columnLefts[roundIndex + 1];

                return nextPositions.flatMap((nextTop, pairIndex) => {
                  const topA = roundPositions[pairIndex * 2];
                  const topB = roundPositions[pairIndex * 2 + 1];
                  const yA = topA + CARD_HEIGHT / 2;
                  const yB = topB + CARD_HEIGHT / 2;
                  const yNext = nextTop + CARD_HEIGHT / 2;

                  return [
                    <line key={`hA-${roundIndex}-${pairIndex}`} x1={xStart} y1={yA} x2={xMid} y2={yA} />,
                    <line key={`hB-${roundIndex}-${pairIndex}`} x1={xStart} y1={yB} x2={xMid} y2={yB} />,
                    <line key={`v-${roundIndex}-${pairIndex}`} x1={xMid} y1={yA} x2={xMid} y2={yB} />,
                    <line key={`hN-${roundIndex}-${pairIndex}`} x1={xMid} y1={yNext} x2={xEnd} y2={yNext} />,
                  ];
                });
              })}
            </g>
          </svg>

          {positions.map((roundPositions, roundIndex) => {
            const label = roundLabels[roundIndex];
            return roundPositions.map((top, matchIndex) => {
              const isFirstRound = roundIndex === 0;
              const isFinal = roundIndex === rounds - 1;
              const cardLabel = isFirstRound
                ? firstRoundLabels[matchIndex]
                : isFinal
                  ? "Final"
                  : `${label} - Match ${matchIndex + 1}`;

              return (
                <div
                  key={`round-${roundIndex}-match-${matchIndex}`}
                  style={{
                    left: `${columnLefts[roundIndex]}px`,
                    top: `${top}px`,
                    width: `${CARD_WIDTH}px`,
                    height: `${CARD_HEIGHT}px`,
                  }}
                  title={cardLabel}
                  className={`absolute rounded-2xl border border-white/10 px-4 py-3 text-sm flex items-center justify-center text-center ${
                    isFinal ? "bg-[#f6f2e8] text-[#0b0f14] font-semibold" : "bg-[#10151c] text-white/80"
                  }`}
                >
                  <span className="truncate w-full">{cardLabel}</span>
                </div>
              );
            });
          })}
        </div>
      </div>
    </div>
  );
}
