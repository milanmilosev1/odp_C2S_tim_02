export type TeamMaps = {
  names: Record<number, string>;
  tags: Record<number, string>;
  logos: Record<number, string>;
};

export function TeamIdentity({
  teamId,
  teamMaps
}: {
  teamId: number;
  teamMaps: TeamMaps;
}) {
  const teamName = teamMaps.names[teamId] ?? `Team #${teamId}`;
  const logo = teamMaps.logos[teamId];

  return (
    <>
      {logo ? (
        <img src={logo} alt={teamName} className="w-5 h-5 rounded-full object-cover" />
      ) : (
        <div className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white/60">
          {(teamMaps.names[teamId] ?? `T${teamId}`)[0]}
        </div>
      )}
      <span className="truncate">{teamName}</span>
    </>
  );
}
