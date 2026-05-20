import { useEffect, useState } from "react";
import { PageHeader, Table, TableHead, Empty, ErrorBox } from "../../components/ui/UI";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import type { Game } from "../../types/landing/types";

export default function AdminGamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [error, setError] = useState<string>();

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await gamesApi.getAll();
      setGames(response.data ?? []);
    } catch (err) {
      setError("Failed to load games");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <PageHeader eyebrow="Admin" title="Games Catalogue" />
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium">
          + Add Game
        </button>
      </div>

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
        <h3 className="text-lg font-medium text-white mb-2">Supported Games</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          Add new games to the catalogue, or edit and remove supported games.
        </p>

        {error && <ErrorBox message={error} />}
        {games.length === 0 && !error ? (
          <Empty message="No games in catalogue." />
        ) : (
          <Table>
            <TableHead columns={["ID", "Name", "Genre", "Max Team Size", "Active Tournaments"]} />
            <tbody>
              {games.map((game) => (
                <tr key={game.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3.5 text-white/50 text-sm font-medium">#{game.id}</td>
                  <td className="px-5 py-3.5 text-white/80 text-sm">{game.name}</td>
                  <td className="px-5 py-3.5 text-white/40 text-sm">{game.genre}</td>
                  <td className="px-5 py-3.5 text-white/40 text-sm">{game.maxTeamSize}</td>
                  <td className="px-5 py-3.5 text-white/40 text-sm">{game.activeTournaments}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </div>
  );
}
