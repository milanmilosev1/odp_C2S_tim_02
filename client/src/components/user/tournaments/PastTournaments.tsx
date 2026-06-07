import { useState } from "react";
import { createPortal } from "react-dom";
import type { Tournament } from "../../../types/landing/types";

type PastTournamentsProps = {
  tournaments: Tournament[];
  getGameName: (gameId: number) => string;
  formatDate: (value?: string) => string;
};

export function TournamentDetailModal({
  tournament,
  getGameName,
  formatDate,
  onClose,
}: {
  tournament: Tournament;
  getGameName: (gameId: number) => string;
  formatDate: (value?: string) => string;
  onClose: () => void;
}) {
  const registrations = tournament.registrations ?? [];

  return createPortal(
    <div
      style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", backgroundColor: "rgba(0,0,0,0.75)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ backdropFilter: "blur(8px)" }} className="bg-[#0b0f18] border border-white/10 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/8">
          <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
            {getGameName(tournament.gameId)}
          </p>
          <h2 className="text-2xl font-black uppercase tracking-tight text-white">
            {tournament.name}
          </h2>
          <p className="text-white/30 text-xs mt-1 uppercase tracking-wider font-bold">
            {tournament.format ? String(tournament.format).replace("_", " ") : ""}
          </p>
        </div>

        <div className="p-6 grid grid-cols-2 gap-4">
          <div className="bg-white/3 border border-white/5 rounded-2xl p-4">
            <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-1">Prize Pool</p>
            <p className="text-green-400 text-xl font-black">
              {typeof tournament.prizePool === "number"
                ? `$${tournament.prizePool.toLocaleString()}`
                : tournament.prizePool ?? "-"}
            </p>
          </div>
          <div className="bg-white/3 border border-white/5 rounded-2xl p-4">
            <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-1">Teams</p>
            <p className="text-white text-xl font-black">
              {registrations.length > 0 ? registrations.length : (tournament.teamCount ?? "-")}
            </p>
          </div>
          <div className="bg-white/3 border border-white/5 rounded-2xl p-4">
            <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-1">Start Date</p>
            <p className="text-white text-sm font-bold">{formatDate(tournament.startDate)}</p>
          </div>
          <div className="bg-white/3 border border-white/5 rounded-2xl p-4">
            <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-1">Status</p>
            <p className="text-white text-sm font-bold uppercase">
              {String(tournament.status).replace("_", " ")}
            </p>
          </div>
        </div>

        {registrations.length > 0 && (
          <div className="px-6 pb-2">
            <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-3">
              Registered Teams ({registrations.length})
            </p>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {registrations.map((reg, i) => (
                <div
                  key={String(reg.teamId) + i}
                  className="flex items-center justify-between bg-white/3 border border-white/5 rounded-xl px-4 py-2"
                >
                  <span className="text-white/70 text-xs font-semibold">
                    {(reg as { teamName?: string }).teamName ?? `Team #${reg.teamId}`}
                  </span>
                  <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wide ${
                    reg.status === "confirmed"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-white/5 text-white/30"
                  }`}>
                    {reg.status ?? "registered"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all text-sm font-bold uppercase tracking-widest"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function PastTournaments({
  tournaments,
  getGameName,
  formatDate,
}: PastTournamentsProps) {
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  return (
    <div className="bg-white/2 border border-white/5 rounded-[2rem] p-6 backdrop-blur-md">
      {tournaments.length === 0 ? (
        <p className="text-center py-10 opacity-20 uppercase tracking-[0.3em] text-[10px]">
          No completed tournaments yet
        </p>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tournaments.map((tournament) => (
            <button
              key={tournament.id}
              onClick={() => setSelectedTournament(tournament)}
              className="text-left p-5 rounded-2xl border bg-white/3 border-white/5 hover:border-white/20 hover:bg-white/5 transition-all cursor-pointer group"
            >
              <p className="text-blue-400 text-[10px] font-bold tracking-widest uppercase mb-1">
                {getGameName(tournament.gameId)}
              </p>
              <h4 className="text-lg font-black uppercase tracking-tight group-hover:text-white transition-colors">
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
              <p className="text-white/25 text-[10px] mt-2 uppercase tracking-wide group-hover:text-white/40 transition-colors">
                Click for details →
              </p>
            </button>
          ))}
        </div>
      )}

      {selectedTournament && (
        <TournamentDetailModal
          tournament={selectedTournament}
          getGameName={getGameName}
          formatDate={formatDate}
          onClose={() => setSelectedTournament(null)}
        />
      )}
    </div>
  );
}
