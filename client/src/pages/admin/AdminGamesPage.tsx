import { useEffect, useState } from "react";
import {
    PageHeader,
    Table,
    TableHead,
    Empty,
    ErrorBox,
    SuccessBox,
    Spinner,
} from "../../components/ui/UI";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import type { Game } from "../../types/landing/types";

const GENRES = ["ACTION", "FPS", "RPG", "SPORTS", "MOBA", "BATTLE_ROYALE", "FIGHTING", "OTHER"];


interface GameFormProps {
    initial?: Game;
    onClose: () => void;
    onSaved: (savedGame?: Game, msg?: string) => void;
}

function GameFormModal({ initial, onClose, onSaved }: GameFormProps) {
    const isEdit = !!initial;

    const [name, setName]               = useState(initial?.name ?? "");
    const [genre, setGenre]             = useState(initial?.genre ?? GENRES[0]);
    const [maxTeamSize, setMaxTeamSize] = useState(initial?.maxTeamSize ?? 5);
    const [logo, setLogo]               = useState(initial?.logo ?? "");
    const [saving, setSaving]           = useState(false);
    const [error, setError]             = useState("");

    const validate = () => {
        if (!name.trim()) return "Naziv igre je obavezan.";
        if (maxTeamSize < 1 || maxTeamSize > 20) return "Maksimalan broj igrača mora biti između 1 i 20.";
        return "";
    };

    const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            setError("Logotip mora biti manji od 2MB.");
            return;
        }

        // Validate file type
        if (!file.type.startsWith("image/")) {
            setError("Samo slike su dozvoljene.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            setLogo(event.target?.result as string);
            setError("");
        };
        reader.onerror = () => {
            setError("Greška pri čitanju fajla.");
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async () => {
        const err = validate();
        if (err) { setError(err); return; }

        setSaving(true);
        setError("");

        const payload: any = { name: name.trim(), genre, maxTeamSize };
        if (logo) {
            payload.logo = logo;
        }

        const res = isEdit
            ? await gamesApi.update(Number(initial!.id), payload)
            : await gamesApi.create(payload);

        setSaving(false);
        console.log("Game create/update response:", res);

        if (res.success) {
            // Always ask parent to refetch so we display the authoritative, fully-populated entity
            onSaved(undefined, isEdit ? "Igra je uspešno izmenjena." : "Igra je uspešno dodata.");
        } else {
            setError(res.message || "Greška pri čuvanju.");
        }
    };

    const inputClass =
        "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50 placeholder:text-white/15 transition-colors";

    const labelClass = "block text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2";

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl space-y-6">
                <div>
                    <h2 className="text-xl font-semibold text-white">
                        {isEdit ? "Izmeni igru" : "Dodaj igru"}
                    </h2>
                    <p className="text-white/30 text-sm mt-1">
                        {isEdit
                            ? "Izmeni podatke igre u katalogu."
                            : "Dodaj novu igru u globalni katalog platfome."}
                    </p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className={labelClass}>Naziv igre <span className="text-red-400">*</span></label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="npr. League of Legends"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Žanr <span className="text-red-400">*</span></label>
                        <select
                            value={genre}
                            onChange={(e) => setGenre(e.target.value)}
                            className={inputClass + " cursor-pointer"}
                        >
                            {GENRES.map((g) => (
                                <option key={g} value={g}>{g}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>
                            Maks. igrača po timu <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="number"
                            min={1}
                            max={20}
                            value={maxTeamSize}
                            onChange={(e) => setMaxTeamSize(parseInt(e.target.value) || 1)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Logotip igre</label>
                        <div className="space-y-3">
                            {logo && (
                                <div className="flex items-center gap-3">
                                    <img
                                        src={logo}
                                        alt="Game logo preview"
                                        className="w-16 h-16 rounded-lg object-cover border border-white/10"
                                    />
                                    <div>
                                        <p className="text-white/50 text-xs mb-2">Trenutni logotip</p>
                                        <button
                                            type="button"
                                            onClick={() => setLogo("")}
                                            className="text-xs text-red-400 hover:text-red-300 transition-colors"
                                        >
                                            Ukloni
                                        </button>
                                    </div>
                                </div>
                            )}
                            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-white/20 hover:border-white/40 hover:bg-white/5 cursor-pointer transition-colors">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoChange}
                                    className="hidden"
                                />
                                <span className="text-white/50 text-sm">Izaberi logotip</span>
                            </label>
                        </div>
                    </div>
                </div>

                {error && <ErrorBox message={error} />}

                <div className="flex justify-end gap-3 pt-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors text-sm"
                    >
                        Otkaži
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={saving}
                        className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors disabled:opacity-40 flex items-center gap-2"
                    >
                        {saving ? <Spinner size={14} /> : null}
                        {isEdit ? "Sačuvaj izmene" : "Dodaj igru"}
                    </button>
                </div>
            </div>
        </div>
    );
}


function DeleteConfirmModal({
    game,
    onClose,
    onDeleted,
}: {
    game: Game;
    onClose: () => void;
    onDeleted: (gameId: number) => void;
}) {
    const [deleting, setDeleting] = useState(false);
    const [error, setError]       = useState("");

    const handleDelete = async () => {
        setDeleting(true);
        const res = await gamesApi.deleteGame(Number(game.id));
        setDeleting(false);
        if (res.success) {
            onDeleted(Number(game.id));
        } else {
            setError(res.message || "Brisanje nije uspelo.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-8 w-full max-w-sm shadow-2xl space-y-5">
                <div>
                    <h2 className="text-xl font-semibold text-white">Obriši igru</h2>
                    <p className="text-white/40 text-sm mt-2">
                        Da li si siguran da želiš da obrišeš{" "}
                        <span className="text-white font-medium">{game.name}</span>?
                        Igra se može obrisati samo ako nema aktivnih turnira.
                    </p>
                </div>

                {error && <ErrorBox message={error} />}

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors text-sm"
                    >
                        Otkaži
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors disabled:opacity-40 flex items-center gap-2"
                    >
                        {deleting ? <Spinner size={14} /> : null}
                        Obriši
                    </button>
                </div>
            </div>
        </div>
    );
}


export default function AdminGamesPage() {
    const [games, setGames]             = useState<Game[]>([]);
    const [loading, setLoading]         = useState(true);
    const [error, setError]             = useState("");
    const [success, setSuccess]         = useState("");

    const [showAdd, setShowAdd]         = useState(false);
    const [editTarget, setEditTarget]   = useState<Game | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Game | null>(null);

    const fetchGames = async (showSpinner = false) => {
        if (showSpinner) setLoading(true);
        setError("");
        const res = await gamesApi.getAll();
        if (res.success) {
            setGames(res.data ?? []);
        } else {
            setError(res.message || "Failed to load games");
        }
        setLoading(false);
    };

    useEffect(() => { fetchGames(true); }, []);

    const handleSaved = async (savedGame?: Game, msg?: string) => {
        if (savedGame) {
            setGames((prev) => {
                const exists = prev.some((g) => String(g.id) === String(savedGame.id));
                if (exists) {
                    return prev.map((g) => (String(g.id) === String(savedGame.id) ? savedGame : g));
                }
                return [...prev, savedGame];
            });
            setShowAdd(false);
            setEditTarget(null);
            setSuccess(msg ?? "Igra je uspešno sačuvana.");
            setTimeout(() => setSuccess(""), 3000);
        } else {
            await fetchGames(false);
            setShowAdd(false);
            setEditTarget(null);
            setSuccess(msg ?? "");
            setTimeout(() => setSuccess(""), 3000);
        }
    };

    const handleDeleted = (deletedGameId: number) => {
        setGames((prevGames) => prevGames.filter((game) => String(game.id) !== String(deletedGameId)));
        setDeleteTarget(null);
        setSuccess("Igra je uspešno obrisana.");
        setTimeout(() => setSuccess(""), 3000);
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <PageHeader eyebrow="Admin" title="Games Catalogue" />
                <button
                    onClick={() => setShowAdd(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium"
                >
                    + Add Game
                </button>
            </div>

            {error   && <ErrorBox message={error} />}
            {success && <SuccessBox message={success} />}

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
                <h3 className="text-lg font-medium text-white mb-2">Supported Games</h3>
                <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
                    Add new games to the catalogue, or edit and remove supported games.
                    A game can only be deleted if it has no associated tournaments.
                </p>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Spinner size={24} />
                    </div>
                ) : games.length === 0 ? (
                    <Empty message="No games in catalogue." />
                ) : (
                    <Table>
                        <TableHead columns={["ID", "Logo", "Name", "Genre", "Max Team Size", "Active Tournaments", "Actions"]} />
                        <tbody>
                            {games.map((game) => (
                                <tr
                                    key={game.id}
                                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                                >
                                    <td className="px-5 py-3.5 text-white/50 text-sm font-mono">#{game.id}</td>
                                    <td className="px-5 py-3.5">
                                        {game.logo ? (
                                            <img
                                                src={game.logo}
                                                alt={game.name}
                                                className="w-10 h-10 rounded-lg object-cover border border-white/10"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/30 text-xs font-medium">
                                                {game.name[0]?.toUpperCase()}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-white text-sm font-medium">{game.name}</td>
                                    <td className="px-5 py-3.5 text-white/40 text-sm">{game.genre}</td>
                                    <td className="px-5 py-3.5 text-white/40 text-sm">{game.maxTeamSize}</td>
                                    <td className="px-5 py-3.5 text-sm">
                                        <span className={`font-medium ${(game.activeTournaments ?? 0) > 0 ? "text-sky-400" : "text-white/30"}`}>
                                            {game.activeTournaments ?? 0}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setEditTarget(game)}
                                                className="px-3 py-1 rounded-lg text-xs font-medium border border-white/10 text-white/50 hover:border-white/20 hover:text-white transition-colors"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => setDeleteTarget(game)}
                                                disabled={(game.activeTournaments ?? 0) > 0}
                                                className="px-3 py-1 rounded-lg text-xs font-medium border border-red-500/20 text-red-400 hover:border-red-500/40 hover:bg-red-500/10 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                                                title={(game.activeTournaments ?? 0) > 0 ? "Cannot delete — game has active tournaments" : "Delete game"}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>

            {/* Modali */}
            {showAdd && (
                <GameFormModal
                    onClose={() => setShowAdd(false)}
                    onSaved={(g, m) => handleSaved(g, m ?? "Igra je uspešno dodata.")}
                />
            )}

            {editTarget && (
                <GameFormModal
                    initial={editTarget}
                    onClose={() => setEditTarget(null)}
                    onSaved={(g, m) => handleSaved(g, m ?? "Igra je uspešno izmenjena.")}
                />
            )}

            {deleteTarget && (
                <DeleteConfirmModal
                    game={deleteTarget}
                    onClose={() => setDeleteTarget(null)}
                    onDeleted={handleDeleted}
                />
            )}
        </div>
    );
}