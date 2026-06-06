import { useState, useEffect } from "react";
import type { Tournament, Game } from "../../types/landing/types";
import { TournamentFormat, TournamentStatus } from "../../types/landing/types";

type EditTournamentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: number, updated: Tournament) => Promise<void>;
  tournament: Tournament | null;
  games: Game[];
};

type TournamentFormData = Omit<
  Tournament,
  "gameId" | "maxTeams" | "minTeamSize" | "prizePool"
> & {
  gameId: number | "";
  maxTeams: number | "";
  minTeamSize: number | "";
  prizePool: number | "";
};

export function EditTournamentModal({
  isOpen,
  onClose,
  onSubmit,
  tournament,
  games,
}: EditTournamentModalProps) {
  const [formData, setFormData] = useState<TournamentFormData | null>(null);
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (tournament) {
      setFormData({
        ...tournament,
        gameId: Number(tournament.gameId),
        maxTeams: Number(tournament.maxTeams),
        minTeamSize: Number(tournament.minTeamSize),
        prizePool:
          tournament.prizePool === null || tournament.prizePool === undefined
            ? ""
            : Number(tournament.prizePool),
      });

      setError("");
    }
  }, [tournament]);

  useEffect(() => {
    if (!isOpen) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);


  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    if (!formData) return;

    const { name, value } = e.target;

    let parsedValue: string | number = value;

    if (
      name === "gameId" ||
      name === "maxTeams" ||
      name === "minTeamSize" ||
      name === "prizePool"
    ) {
      parsedValue = value === "" ? "" : Number(value);
    }

    setFormData((prev) =>
      prev ? { ...prev, [name]: parsedValue } : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData || !tournament) return;

    setError("");

    if (!String(formData.name).trim()) {
      setError("Tournament name is required");
      return;
    }

    if (formData.gameId === "" || Number(formData.gameId) === 0) {
      setError("Please select a game");
      return;
    }

    if (formData.maxTeams === "" || Number(formData.maxTeams) < 1) {
      setError("Maximum teams must be greater than 0");
      return;
    }

    if (formData.minTeamSize === "" || Number(formData.minTeamSize) < 1) {
      setError("Minimum team size must be at least 1");
      return;
    }

    if (formData.registrationDeadline && formData.startDate) {
      if (
        new Date(formData.registrationDeadline) >= new Date(formData.startDate)
      ) {
        setError("Registration deadline must be before the start date");
        return;
      }
    }

    const selectedGame = games.find(
      (g) => Number(g.id) === Number(formData.gameId)
    );

    if (
      selectedGame &&
      Number(formData.minTeamSize) > Number(selectedGame.maxTeamSize)
    ) {
      setError(
        `Minimum team size (${formData.minTeamSize}) cannot exceed the game's maximum team size (${selectedGame.maxTeamSize})`
      );
      return;
    }

    const payload = {
  name: String(formData.name).trim(),
  gameId: Number(formData.gameId),
  format: String(formData.format).toLowerCase(),
  maxTeams: Number(formData.maxTeams),
  minTeamSize: Number(formData.minTeamSize),
  prizePool: formData.prizePool === "" ? 0 : Number(formData.prizePool),
  registrationDeadline: String(formData.registrationDeadline).slice(0, 16),
  startDate: String(formData.startDate).slice(0, 16),
  status: String(formData.status).toLowerCase(),
} as Tournament;

setSubmitting(true);

try {
  await onSubmit(Number(tournament.id), payload);
  onClose();
} catch (err) {
  setError(
    err instanceof Error ? err.message : "Failed to update tournament"
  );
} finally {
  setSubmitting(false);
}};

  if (!isOpen || !formData) return null;

  const inputClass =
    "px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 transition disabled:opacity-50";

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
          aria-labelledby="edit-tournament-title"
          className="rounded-[28px] border border-white/10 bg-[#0f141b] text-white/90 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] max-h-[85vh] flex flex-col"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-white/50">
                Edit Tournament
              </p>
              <h3 id="edit-tournament-title" className="text-xl font-semibold">
                {String(tournament?.name)}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-9 w-9 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/50 transition disabled:opacity-50"
              aria-label="Close edit tournament"
            >
              ✕
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="px-6 py-5 overflow-y-auto flex-1 space-y-6"
          >
            {error && (
              <div className="border border-red-500/20 bg-red-500/10 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-name"
                  className="text-sm font-medium text-white/80"
                >
                  Tournament Name *
                </label>
                <input
                  id="edit-name"
                  type="text"
                  name="name"
                  value={String(formData.name)}
                  onChange={handleChange}
                  disabled={submitting}
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-gameId"
                  className="text-sm font-medium text-white/80 "
                >
                  Game *
                </label>
                <select 
                  id="edit-gameId"
                  name="gameId"
                  value={formData.gameId}
                  onChange={handleChange}
                  disabled={submitting}
                  className={inputClass}
                  required
                >
                  <option className="bg-black" value="">Select a game</option>
                  {games.map((game) => (
                    <option className="bg-black" key={game.id} value={game.id}>
                      {game.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-format"
                  className="text-sm font-medium text-white/80"
                >
                  Tournament Format *
                </label>
                <select
                  id="edit-format"
                  name="format"
                  value={String(formData.format)}
                  onChange={handleChange}
                  disabled={submitting}
                  className={inputClass}
                >
                  <option className="bg-black" value={TournamentFormat.SINGLE_ELIMINATION}>
                    Single Elimination
                  </option>
                  <option className="bg-black" value={TournamentFormat.DOUBLE_ELIMINATION}>
                    Double Elimination
                  </option>
                  <option className="bg-black" value={TournamentFormat.ROUND_ROBIN}>
                    Round Robin
                  </option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-status"
                  className="text-sm font-medium text-white/80"
                >
                  Status *
                </label>
                <select
                  id="edit-status"
                  name="status"
                  value={String(formData.status)}
                  onChange={handleChange}
                  disabled={submitting}
                  className={inputClass}
                >
                  <option className="bg-black" value={TournamentStatus.UPCOMING}>Upcoming</option>
                  <option className="bg-black" value={TournamentStatus.REGISTRATION_OPEN}>
                    Registration Open
                  </option>
                  <option className="bg-black" value={TournamentStatus.REGISTRATION_CLOSED}>
                    Registration Closed
                  </option>
                  <option className="bg-black" value={TournamentStatus.ONGOING}>Ongoing</option>
                  <option className="bg-black" value={TournamentStatus.COMPLETED}>Completed</option>
                  <option className="bg-black" value={TournamentStatus.CANCELLED}>Cancelled</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-maxTeams"
                  className="text-sm font-medium text-white/80"
                >
                  Maximum Teams *
                </label>
                <input
                  id="edit-maxTeams"
                  type="number"
                  name="maxTeams"
                  value={formData.maxTeams}
                  onChange={handleChange}
                  disabled={submitting}
                  min="1"
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-minTeamSize"
                  className="text-sm font-medium text-white/80"
                >
                  Minimum Team Size *
                </label>
                <input
                  id="edit-minTeamSize"
                  type="number"
                  name="minTeamSize"
                  value={formData.minTeamSize}
                  onChange={handleChange}
                  disabled={submitting}
                  min="1"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="edit-prizePool"
                className="text-sm font-medium text-white/80"
              >
                Prize Pool
              </label>
              <input
                id="edit-prizePool"
                type="number"
                name="prizePool"
                value={formData.prizePool}
                onChange={handleChange}
                disabled={submitting}
                min="0"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-registrationDeadline"
                  className="text-sm font-medium text-white/80"
                >
                  Registration Deadline *
                </label>
                <input
                  id="edit-registrationDeadline"
                  type="datetime-local"
                  name="registrationDeadline"
                  value={
                    formData.registrationDeadline
                      ? String(formData.registrationDeadline).slice(0, 16)
                      : ""
                  }
                  onChange={handleChange}
                  disabled={submitting}
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="edit-startDate"
                  className="text-sm font-medium text-white/80"
                >
                  Start Date *
                </label>
                <input
                  id="edit-startDate"
                  type="datetime-local"
                  name="startDate"
                  value={
                    formData.startDate
                      ? String(formData.startDate).slice(0, 16)
                      : ""
                  }
                  onChange={handleChange}
                  disabled={submitting}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl border border-white/15 text-white/70 hover:text-white hover:border-white/30 text-sm transition disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
