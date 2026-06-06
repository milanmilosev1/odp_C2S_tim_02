import type {
  Registration,
  Team,
  TeamDetails,
  Tournament,
} from "../../../types/landing/types";

type RegistrationPanelProps = {
  selectedTournament?: Tournament;
  selectedTeamId: string;
  myTeams: Team[];
  selectedRosterIds: number[];
  substituteUserId: string;
  rosterCount: number;
  maxRosterSize: number;
  teamMembers: NonNullable<TeamDetails["membersList"]>;
  isRegistering: boolean;
  isTeamDetailsLoading: boolean;
  isTeamAlreadyRegistered: boolean;
  isCorrectGameForTournament: boolean;
  isRegistrationOpen: boolean;
  isRosterReady: boolean;
  rosterValidationMessage: string;
  getGameName: (gameId: number) => string;
  formatDate: (value?: string) => string;
  getRegistrations: (tournament: Tournament | undefined) => Registration[];
  onSelectedTeamIdChange: (value: string) => void;
  onSubstituteUserIdChange: (value: string) => void;
  onToggleRosterPlayer: (playerId: number) => void;
  onRegister: () => void;
};

export function RegistrationPanel({
  selectedTournament,
  selectedTeamId,
  myTeams,
  selectedRosterIds,
  substituteUserId,
  rosterCount,
  maxRosterSize,
  teamMembers,
  isRegistering,
  isTeamDetailsLoading,
  isTeamAlreadyRegistered,
  isCorrectGameForTournament,
  isRegistrationOpen,
  isRosterReady,
  rosterValidationMessage,
  getGameName,
  formatDate,
  getRegistrations,
  onSelectedTeamIdChange,
  onSubstituteUserIdChange,
  onToggleRosterPlayer,
  onRegister,
}: RegistrationPanelProps) {
  return (
    <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-10 backdrop-blur-md flex-1 flex flex-col min-h-112.5">
      {selectedTournament ? (
        <div className="space-y-10 flex flex-col h-full">
          <div className="flex-1">
            <p className="text-blue-400 text-[10px] font-bold tracking-[0.2em] uppercase mb-2 italic">
              Selected Mission
            </p>

            <h3 className="text-4xl font-black uppercase tracking-tighter leading-tight">
              {selectedTournament.name}
            </h3>

            <div className="grid grid-cols-2 gap-3 mt-8">
              <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                  Game
                </p>
                <p className="text-white/70 text-sm font-bold mt-1">
                  {getGameName(selectedTournament.gameId)}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                  Start
                </p>
                <p className="text-white/70 text-sm font-bold mt-1">
                  {formatDate(selectedTournament.startDate)}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                  Deadline
                </p>
                <p className="text-white/70 text-sm font-bold mt-1">
                  {formatDate(selectedTournament.registrationDeadline)}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-[9px] uppercase tracking-widest text-white/25 font-bold">
                  Registered
                </p>
                <p className="text-white/70 text-sm font-bold mt-1">
                  {getRegistrations(selectedTournament).length}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <label className="text-[10px] font-black text-[#f2f0e4]/20 uppercase tracking-[0.3em] block mb-3 ml-1">
                Select Your Team
              </label>

              <select
                className="w-full bg-[#080b0f] border border-white/10 rounded-xl px-6 py-5 text-[11px] tracking-[0.2em] font-bold text-[#f2f0e4] focus:border-blue-400 outline-none appearance-none cursor-pointer disabled:opacity-50"
                value={selectedTeamId}
                onChange={(e) => onSelectedTeamIdChange(e.target.value)}
                disabled={isRegistering}
              >
                <option value="">SELECT TEAM</option>
                {myTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    [{team.tag}] {team.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedTeamId && (
              <div className="mt-8 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-[10px] font-black text-[#f2f0e4]/25 uppercase tracking-[0.3em]">
                      Main Roster
                    </label>
                    <span className="text-[9px] font-bold text-white/25 uppercase tracking-widest">
                      {rosterCount}/{maxRosterSize}
                    </span>
                  </div>

                  {isTeamDetailsLoading ? (
                    <p className="text-[10px] uppercase tracking-[0.3em] text-white/25">
                      Loading team roster...
                    </p>
                  ) : teamMembers.length === 0 ? (
                    <p className="text-[10px] uppercase tracking-[0.3em] text-red-400/70">
                      No selectable members
                    </p>
                  ) : (
                    <div className="grid gap-2 max-h-60 overflow-y-auto pr-1">
                      {teamMembers.map((member) => {
                        const isChecked = selectedRosterIds.includes(member.id);
                        const isDisabled =
                          !isChecked && selectedRosterIds.length >= maxRosterSize;

                        return (
                          <label
                            key={member.id}
                            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-all ${
                              isChecked
                                ? "border-blue-500/40 bg-blue-500/10 text-white"
                                : "border-white/5 bg-white/3 text-white/60"
                            } ${
                              isDisabled
                                ? "opacity-35 cursor-not-allowed"
                                : "cursor-pointer hover:border-white/20"
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block text-sm font-bold truncate">
                                {member.gamerTag}
                              </span>
                              <span className="block text-[9px] uppercase tracking-widest text-white/25 font-bold mt-0.5">
                                {member.role || "Member"}
                              </span>
                            </span>

                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={isDisabled || isRegistering}
                              onChange={() => onToggleRosterPlayer(member.id)}
                              className="h-4 w-4 accent-blue-500"
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-black text-[#f2f0e4]/25 uppercase tracking-[0.3em] block mb-3">
                    Substitute
                  </label>

                  <select
                    className="w-full bg-[#080b0f] border border-white/10 rounded-xl px-4 py-3 text-[11px] tracking-[0.16em] font-bold text-[#f2f0e4] focus:border-blue-400 outline-none disabled:opacity-50"
                    value={substituteUserId}
                    disabled={
                      isRegistering ||
                      isTeamDetailsLoading ||
                      teamMembers.length === 0
                    }
                    onChange={(e) => onSubstituteUserIdChange(e.target.value)}
                  >
                    <option value="">NO SUBSTITUTE</option>
                    {teamMembers
                      .filter((member) => !selectedRosterIds.includes(member.id))
                      .map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.gamerTag}
                        </option>
                      ))}
                  </select>
                </div>

                <p
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    isRosterReady ? "text-emerald-400" : "text-white/35"
                  }`}
                >
                  {rosterValidationMessage}
                </p>
              </div>
            )}
          </div>

          <button
            className="w-full bg-[#f2f0e4] text-[#080b0f] py-5 rounded-xl text-[11px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all duration-300 disabled:opacity-10 disabled:cursor-not-allowed"
            disabled={
              isRegistering ||
              !selectedTeamId ||
              isTeamAlreadyRegistered ||
              !isCorrectGameForTournament ||
              !isRegistrationOpen ||
              !isRosterReady ||
              isTeamDetailsLoading
            }
            onClick={onRegister}
          >
            {isRegistering
              ? "Processing..."
              : isTeamAlreadyRegistered
              ? "Already Registered"
              : !isCorrectGameForTournament
              ? "Invalid Game Roster"
              : isRegistrationOpen
              ? "Confirm Registration"
              : "Registration Closed"}
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20 italic">
          <p className="text-[10px] font-black uppercase tracking-[0.4em]">
            Select a tournament from the list
          </p>
        </div>
      )}
    </div>
  );
}
