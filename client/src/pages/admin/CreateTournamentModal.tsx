import { useState, useEffect } from "react";
import type { CreateTournamentDto } from "../../models/tournament/CreateTournamentDto";
import { TournamentFormat, TournamentStatus, type Game } from "../../types/landing/types";

type CreateTournamentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (tournament: CreateTournamentDto) => Promise<void>;
  games: Game[];
};

export function CreateTournamentModal({
  isOpen,
  onClose,
  onSubmit,
  games,
}: CreateTournamentModalProps) {
  const [formData, setFormData] = useState<CreateTournamentDto>({
    name: "",
    gameId: 0,
    format: TournamentFormat.SINGLE_ELIMINATION,
    maxTeams: 0,
    minTeamSize: 1,
    prizePool: 0,
    registrationDeadline: "",
    startDate: "",
    status: TournamentStatus.UPCOMING,
  });

  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    let parsedValue: string | number = value;
    if (name === "gameId" || name === "maxTeams" || name === "minTeamSize" || name === "prizePool") {
      parsedValue = value ? parseInt(value) : 0;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: parsedValue,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    
    if (!formData.name.trim()) {
      setError("Tournament name is required");
      return;
    }

    if (formData.gameId === 0) {
      setError("Please select a game");
      return;
    }

    if (formData.maxTeams === 0) {
      setError("Maximum teams must be greater than 0");
      return;
    }

    if (formData.minTeamSize < 1) {
      setError("Minimum team size must be at least 1");
      return;
    }

    if (!formData.registrationDeadline) {
      setError("Registration deadline is required");
      return;
    }

    if (!formData.startDate) {
      setError("Start date is required");
      return;
    }

    if (formData.registrationDeadline && formData.startDate && new Date(formData.registrationDeadline) >= new Date(formData.startDate)) 
      {
        setError("Registration deadline must be before the start date");
        return;
      }

    const selectedGame = games.find((g) => Number(g.id) === formData.gameId);

    if (selectedGame && Number(formData.minTeamSize) > selectedGame.maxTeamSize) {
      setError(
        `Minimum team size (${formData.minTeamSize}) cannot exceed the game's maximum team size (${selectedGame.maxTeamSize})`
      );
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({
        name: "",
        gameId: 0,
        format: TournamentFormat.SINGLE_ELIMINATION,
        maxTeams: 0,
        minTeamSize: 1,
        prizePool: 0,
        registrationDeadline: "",
        startDate: "",
        status: TournamentStatus.UPCOMING,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create tournament");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return <></>;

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
          aria-labelledby="create-tournament-title"
          className="rounded-[28px] border border-white/10 bg-[#0f141b] text-white/90 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] max-h-[85vh] flex flex-col"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-white/50">Create New Tournament</p>
              <h3 id="create-tournament-title" className="text-xl font-semibold">
                Tournament Details
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-9 w-9 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/50 transition disabled:opacity-50"
              aria-label="Close tournament creation"
            >
              �
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-5 overflow-y-auto flex-1 space-y-6">
            {error && (
              <div className="border border-red-500/20 bg-red-500/10 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            {/* Basic Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-medium text-white/80">
                  Tournament Name *
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="e.g. Championship 2024"
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="gameId" className="text-sm font-medium text-white/80">
                  Game *
                </label>
                <select
                  id="gameId"
                  name="gameId"
                  value={formData.gameId}
                  onChange={handleChange}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                  required
                >
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={0}>Select a game</option>
                  {games.map((game) => (
                    <option className="bg-[#080b0f] text-[#f2f0e4]" key={game.id} value={game.id}>
                      {game.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Format & Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="format" className="text-sm font-medium text-white/80">
                  Tournament Format *
                </label>
                <select
                  id="format"
                  name="format"
                  value={formData.format}
                  onChange={handleChange}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                >
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentFormat.SINGLE_ELIMINATION}>Single Elimination</option>
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentFormat.DOUBLE_ELIMINATION}>Double Elimination</option>
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentFormat.ROUND_ROBIN}>Round Robin</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="status" className="text-sm font-medium text-white/80">
                  Status *
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                >
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentStatus.UPCOMING}>Upcoming</option>
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentStatus.REGISTRATION_OPEN}>Registration Open</option>
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentStatus.REGISTRATION_CLOSED}>Registration Closed</option>
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentStatus.ONGOING}>Ongoing</option>
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentStatus.COMPLETED}>Completed</option>
                  <option className="bg-[#080b0f] text-[#f2f0e4]" value={TournamentStatus.CANCELLED}>Cancelled</option>
                </select>
              </div>
            </div>

            {/* Team Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="maxTeams" className="text-sm font-medium text-white/80">
                  Maximum Teams *
                </label>
                <input
                  id="maxTeams"
                  type="number"
                  name="maxTeams"
                  value={formData.maxTeams || ""}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="e.g. 16"
                  min="1"
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="minTeamSize" className="text-sm font-medium text-white/80">
                  Minimum Team Size *
                </label>
                <input
                  id="minTeamSize"
                  type="number"
                  name="minTeamSize"
                  value={formData.minTeamSize || ""}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="e.g. 3"
                  min="1"
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                  required
                />
              </div>
            </div>

            {/* Prize Pool */}
            <div className="flex flex-col gap-2">
              <label htmlFor="prizePool" className="text-sm font-medium text-white/80">
                Prize Pool
              </label>
              <input
                id="prizePool"
                type="number"
                name="prizePool"
                value={formData.prizePool || ""}
                onChange={handleChange}
                disabled={submitting}
                placeholder="e.g. 10000"
                min="0"
                className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="registrationDeadline" className="text-sm font-medium text-white/80">
                  Registration Deadline *
                </label>
                <input
                  id="registrationDeadline"
                  type="datetime-local"
                  name="registrationDeadline"
                  value={formData.registrationDeadline}
                  onChange={handleChange}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="startDate" className="text-sm font-medium text-white/80">
                  Start Date *
                </label>
                <input
                  id="startDate"
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50"
                  required
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Tournament"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

