import { useEffect, useState } from "react";
import { PageHeader } from "../../components/ui/UI";
import type { Tournament, Game, Team, Registration } from "../../types/landing/types";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { CreateTournamentModal } from "./CreateTournamentModal";
import { EditTournamentModal } from "./EditTournamentModal";
import type { CreateTournamentDto } from "../../models/tournament/CreateTournamentDto";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";

export default function AdminTournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [registrationAction, setRegistrationAction] = useState<string>("");
  const [deletingTournamentId, setDeletingTournamentId] = useState<string>("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament>();
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const fetchTournaments = async () => {
    try {
      const response = await tournametsApi.getAll();
      const tournamentList = response.data ?? [];
      const tournamentsWithRegistrations = await Promise.all(
        tournamentList.map(async (tournament) => {
          const details = await tournametsApi.getTournamnentDetails(Number(tournament.id));

          if (!details.success || !details.data) {
            return tournament;
          }

          return {
            ...details.data.tournament,
            registrations: details.data.registrations ?? []
          };
        })
      );

      setTournaments(tournamentsWithRegistrations);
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

  const fetchTeams = async () => {
    try {
      const response = await teamsApi.getAll();
      setTeams(response.data ?? []);
    } catch (err) {
      console.error("Failed to load teams:", err);
    }
  };

  useEffect(() => {
    void fetchTournaments();
    void fetchGames();
    void fetchTeams();
  }, []);

  const getGame = (gameId: number | string): Game | undefined => {
    return games.find((g) => String(g.id) === String(gameId));
  };

  const getTeamLabel = (teamId: number | string): string => {
    const team = teams.find((t) => String(t.id) === String(teamId));
    return team ? `[${team.tag}] ${team.name}` : `Team #${teamId}`;
  };

  const getRegistrations = (tournament: Tournament): Registration[] => {
    return tournament.registrations ?? [];
  };

  const getPendingRegistrations = (tournament: Tournament): Registration[] => {
    return getRegistrations(tournament).filter((registration) => String(registration.status ?? "").toLowerCase() === "pending");
  };

  const handleRegistrationDecision = async (
    tournamentId: number | string,
    teamId: number | string,
    accepted: boolean
  ) => {
    const actionKey = `${tournamentId}:${teamId}`;

    try {
      setError("");
      setSuccess("");
      setRegistrationAction(actionKey);

      const response = await tournametsApi.confirmRegistration(Number(tournamentId), Number(teamId), accepted);

      if (response.success) {
        await fetchTournaments();
        setSuccess(accepted ? "Registration accepted." : "Registration rejected.");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.message || "Failed to update registration");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update registration");
    } finally {
      setRegistrationAction("");
    }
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
      setEditingTournament(undefined);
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

  const handleDeleteTournament = async (tournament: Tournament) => {
    const confirmed = window.confirm(
      `Delete ${tournament.name}? This will remove its matches, bracket, registrations, and watchlist entries.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      setDeletingTournamentId(String(tournament.id));

      const response = await tournametsApi.deleteTournament(Number(tournament.id));

      if (response.success) {
        setTournaments((current) => current.filter((item) => String(item.id) !== String(tournament.id)));
        setSuccess("Tournament deleted successfully.");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.message || "Failed to delete tournament");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete tournament");
    } finally {
      setDeletingTournamentId("");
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
            {tournaments.map((tournament) => {
              const game = getGame(tournament.gameId);
              const gameName = game ? game.name : `Game #${tournament.gameId}`;

              return (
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
                <div className="text-sm text-white/50 space-y-2">
                  <div className="flex items-center gap-3">
                    {game?.logo ? (
                      <img
                        src={game.logo}
                        alt={gameName}
                        className="h-9 w-9 rounded-lg border border-white/10 object-cover bg-black/30"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-lg border border-white/10 bg-black/30 flex items-center justify-center text-xs font-bold text-white/35">
                        {gameName[0]?.toUpperCase()}
                      </div>
                    )}
                    <p className="min-w-0">
                      Game:{" "}
                      <span className="text-white/80 font-medium">
                        {gameName}
                      </span>
                    </p>
                  </div>
                  <p>
                    Format:{" "}
                    <span className="text-white/80">{tournament.format}</span>
                  </p>
                </div>
                <div className="pt-3 mt-2 border-t border-white/10 space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-white/40">
                        Registrations
                      </p>
                      <span className="text-xs text-white/40">
                        {getPendingRegistrations(tournament).length} pending
                      </span>
                    </div>

                    {getRegistrations(tournament).length === 0 ? (
                      <p className="text-sm text-white/30">No team applications yet.</p>
                    ) : (
                      <div className="max-h-45 space-y-2 overflow-y-auto pr-1">
                        {getRegistrations(tournament).map((registration) => {
                          const status = String(registration.status ?? "pending").toLowerCase();
                          const isPending = status === "pending";
                          const actionKey = `${registration.tournamentId}:${registration.teamId}`;
                          const isUpdating = registrationAction === actionKey;

                          return (
                            <div
                              key={`${registration.tournamentId}-${registration.teamId}`}
                              className="rounded-lg border border-white/10 bg-black/20 px-3 py-2"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-white/80">
                                    {getTeamLabel(registration.teamId)}
                                  </p>
                                  <p className="text-xs uppercase tracking-wide text-white/35">
                                    {status}
                                  </p>
                                </div>

                                {isPending && (
                                  <div className="flex shrink-0 gap-2">
                                    <button
                                      onClick={() => handleRegistrationDecision(registration.tournamentId, registration.teamId, true)}
                                      disabled={isUpdating}
                                      className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 disabled:opacity-40"
                                    >
                                      Accept
                                    </button>
                                    <button
                                      onClick={() => handleRegistrationDecision(registration.tournamentId, registration.teamId, false)}
                                      disabled={isUpdating}
                                      className="rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-40"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => setEditingTournament(tournament)}
                      className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
                    >
                      Manage
                    </button>
                    <button
                      onClick={() => handleDeleteTournament(tournament)}
                      disabled={deletingTournamentId === String(tournament.id)}
                      className="text-sm text-red-400 hover:text-red-300 font-medium transition-colors disabled:opacity-40"
                    >
                      {deletingTournamentId === String(tournament.id) ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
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
        isOpen={Boolean(editingTournament)}
        onClose={() => setEditingTournament(undefined)}
        onSubmit={handleUpdateTournament}
        tournament={editingTournament}
        games={games}
      />
    </div>
  );
}



