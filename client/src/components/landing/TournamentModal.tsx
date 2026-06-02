import { useEffect } from "react";
import type { Tournament, Game } from "../../types/landing/types";
import { BracketDiagram } from "./BracketDiagram";

type TournamentModalProps = {
  tournament: Tournament | null;
  isOpen: boolean;
  onClose: () => void;
  games?: Game[];
};

export function TournamentModal({ tournament, isOpen, onClose, games = [] }: TournamentModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen, tournament?.minTeamSize]);

  const getGameName = (gameId: number | string): string => {
    const game = games.find((g) => String(g.id) === String(gameId));
    return game ? game.name : `Game #${gameId}`;
  };

  if (!isOpen || !tournament) return null;


  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 mx-auto mt-10 w-[min(960px,92vw)]">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tournament-modal-title"
          className="rounded-[28px] border border-white/10 bg-[#0f141b] text-white/90 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] max-h-[85vh] flex flex-col"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-white/50">Tournament details</p>
              <h3 id="tournament-modal-title" className="text-xl font-semibold">
                {tournament.name}
              </h3>
              <p className="text-sm text-white/60 mt-1">{getGameName(tournament.gameId)} - {tournament.format}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/50 transition"
              aria-label="Close tournament details"
            >
              ×
            </button>
          </div>

          <div className="px-6 py-5 grid gap-6 overflow-y-auto min-h-0">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Status</p>
                <p className="font-semibold mt-1">{tournament.status}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Prize pool</p>
                <p className="font-semibold mt-1">{tournament.prizePool ?? "-"}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Min team size</p>
                <p className="font-semibold mt-1">{tournament.minTeamSize ?? "-"}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Registration deadline</p>
                <p className="font-semibold mt-1">{tournament.registrationDeadline?.split("T")[0] ?? "-"}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Game</p>
                <p className="font-semibold mt-1">{getGameName(tournament.gameId)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Format</p>
                <p className="font-semibold mt-1">{tournament.format}</p>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-white/50 mb-3">Bracket</p>
              <BracketDiagram teamCount={tournament.teamCount} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
