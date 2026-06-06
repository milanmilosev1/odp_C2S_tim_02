import type { Tournament } from "../../../types/landing/types";

type PastTournamentsProps = {
  tournaments: Tournament[];
  getGameName: (gameId: number) => string;
  formatDate: (value?: string) => string;
};

export function PastTournaments({
  tournaments,
  getGameName,
  formatDate,
}: PastTournamentsProps) {
  return (
    <div className="bg-white/2 border border-white/5 rounded-[2rem] p-6 backdrop-blur-md">
      {tournaments.length === 0 ? (
        <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
          No completed tournaments yet
        </p>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tournaments.map((tournament) => (
            <div
              key={tournament.id}
              className="p-5 rounded-2xl border bg-white/3 border-white/5"
            >
              <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
                {getGameName(tournament.gameId)}
              </p>
              <h4 className="text-lg font-black uppercase tracking-tight">
                {tournament.name}
              </h4>
              <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-2">
                {formatDate(tournament.startDate)}
              </p>
              <p className="text-green-400 text-[11px] font-black mt-3 tracking-wider">
                {typeof tournament.prizePool === "number"
                  ? `$${tournament.prizePool.toLocaleString()}`
                  : tournament.prizePool}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
