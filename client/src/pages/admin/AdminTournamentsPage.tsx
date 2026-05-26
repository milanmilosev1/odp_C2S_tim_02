import { useEffect, useState } from "react";
import { PageHeader } from "../../components/ui/UI";
import type { Tournament, Game } from "../../types/landing/types";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { CreateTournamentModal } from "./CreateTournamentModal";
import { EditTournamentModal } from "./EditTournamentModal";
import type { CreateTournamentDto } from "../../models/tournament/CreateTournamentDto";
import { gamesApi } from "../../api_services/games/GamesAPIService";

export default function AdminTournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const fetchTournaments = async () => {
    try {
      const response = await tournametsApi.getAll();
      setTournaments(response.data ?? []);
    } catch (err) {
      setError("Failed to load tournaments");
    }
  };

  const fetchGames = async () => {
    try {
      const response = await gamesApi.getAll();
      setGames(response.data ?? []);
    } catch (err) {
      console.error("Failed to load games:", err);
    }
  };

  useEffect(() => {
    void fetchTournaments();
    void fetchGames();
  }, []);

  // Helper: resolve game name from gameId
  const getGameName = (gameId: number | string): string => {
    const game = games.find((g) => String(g.id) === String(gameId));
    return game ? game.name : `Game #${gameId}`;
  };

  const handleCreateTournament = async (tournamentData: CreateTournamentDto) => {
    try {
      setError("");
      setSuccess("");
      const response = await tournametsApi.createTournament(tournamentData);
      if (response.success && response.data) {
        // Optimistically add the new tournament immediately
        setTournaments((prev) => [response.data as Tournament, ...prev]);
        setSuccess("Tournament created successfully!");
        setIsCreateModalOpen(false);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.message || "Failed to create tournament");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create tournament";
      setError(errorMessage);
      throw err;
    }
  };

  const handleUpdateTournament = async (id: number, updated: Tournament) => {
  try {
    setError("");
    setSuccess("");

    console.log("UPDATE ID:", id);
    console.log("UPDATE PAYLOAD:", updated);

    const response = await tournametsApi.updateTournamentInfo(id, updated);

    if (response.success) {
      await fetchTournaments();

      setSuccess("Tournament updated successfully!");
      setEditingTournament(null);
      setTimeout(() => setSuccess(""), 3000);
    } else {
      const message = response.message || "Failed to update tournament";
      setError(message);
      throw new Error(message);
    }
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Failed to update tournament";

    setError(errorMessage);
    throw err;
  }
};

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <PageHeader eyebrow="Admin" title="Tournaments & Applications" />
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium"
        >
          + Create Tournament
        </button>
      </div>

      {error && (
        <div className="border border-red-500/20 bg-red-500/10 text-red-300 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}
      {success && (
        <div className="border border-emerald-500/20 bg-emerald-500/10 text-emerald-300 text-sm px-4 py-3 rounded-xl">
          {success}
        </div>
      )}

      <div className="bg-white/2 border border-white/5 rounded-2xl p-6 min-h-100">
        <h3 className="text-lg font-medium text-white mb-2">Active Tournaments</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          Manage your tournaments and review team applications here.
        </p>

        {tournaments.length === 0 ? (
          <div className="flex items-center justify-center h-48 border border-dashed border-white/10 rounded-xl">
            <p className="text-white/30 text-sm">No tournaments found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tournaments.map((tournament) => (
              <div
                key={tournament.id}
                className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col space-y-2"
              >
                <div className="flex justify-between items-start">
                  <h4 className="text-white font-medium">{tournament.name}</h4>
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/20">
                    {tournament.status}
                  </span>
                </div>
                <div className="text-sm text-white/50 space-y-1">
                  {/* Show game name instead of raw ID */}
                  <p>
                    Game:{" "}
                    <span className="text-white/80">
                      {getGameName(tournament.gameId)}
                    </span>
                  </p>
                  <p>
                    Format:{" "}
                    <span className="text-white/80">{tournament.format}</span>
                  </p>
                </div>
                <div className="pt-2 mt-2 border-t border-white/10 flex justify-end">
                  <button
                    onClick={() => setEditingTournament(tournament)}
                    className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
                  >
                    Manage
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create modal */}
      <CreateTournamentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateTournament}
        games={games}
      />

      {/* Edit / Manage modal */}
      <EditTournamentModal
        isOpen={editingTournament !== null}
        onClose={() => setEditingTournament(null)}
        onSubmit={handleUpdateTournament}
        tournament={editingTournament}
        games={games}
      />
    </div>
  );
}
