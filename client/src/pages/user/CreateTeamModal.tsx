import { useState, useEffect } from "react";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import type { Game } from "../../types/landing/types";

export function CreateTeamModal({
  isOpen,
  onClose,
  onSuccess
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [logo, setLogo] = useState("");
  const [description, setDescription] = useState("");
  const [gameId, setGameId] = useState<number | "">("");
  
  const [games, setGames] = useState<Game[]>([]);
  const [gamesLoading, setGamesLoading] = useState(false);
  
  const [selectedUsersToInvite, setSelectedUsersToInvite] = useState<string[]>([]);
  const [inviteGamerTag, setInviteGamerTag] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inviteMessage, setInviteMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setGamesLoading(true);
      gamesApi.getAll().then((res) => {
        if (res.success && res.data) {
          setGames(res.data);
          if (res.data.length > 0) setGameId(parseInt(res.data[0].id));
        }
      }).finally(() => setGamesLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddInvite = () => {
    const gamerTag = inviteGamerTag.trim();

    if (!gamerTag) {
      setInviteMessage({ text: "Enter a gamerTag before adding an invite.", type: "error" });
      return;
    }

    if (selectedUsersToInvite.some((tag) => tag.toLowerCase() === gamerTag.toLowerCase())) {
      setInviteMessage({ text: `${gamerTag} is already in the invite list.`, type: "error" });
      return;
    }

    setSelectedUsersToInvite((prev) => [...prev, gamerTag]);
    setInviteGamerTag("");
    setInviteMessage({ text: `${gamerTag} added to invite list.`, type: "success" });
  };

  const handleRemoveInvite = (gamerTag: string) => {
    setSelectedUsersToInvite((prev) => prev.filter((tag) => tag !== gamerTag));
    setInviteMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameId) {
      setError("Please select a game.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setInviteMessage(null);

    try {
      const res = await teamsApi.create({ 
        name, 
        tag, 
        logo, 
        description, 
        gameId: Number(gameId) 
      });
      if (res.success && res.data) {
        const createdTeamId = Number(res.data.id);
        const inviteResults: string[] = [];

        for (const gamerTag of selectedUsersToInvite) {
          const inviteRes = await teamsApi.invite(createdTeamId, gamerTag);
          inviteResults.push(
            inviteRes.success
              ? `${gamerTag}: invited`
              : `${gamerTag}: ${inviteRes.message || "invite failed"}`
          );
        }

        onSuccess();
        setName("");
        setTag("");
        setLogo("");
        setDescription("");
        setGameId(games.length > 0 ? parseInt(games[0].id) : "");
        setSelectedUsersToInvite([]);
        setInviteGamerTag("");
        setInviteMessage({
          text: inviteResults.length > 0
            ? `Team created. ${inviteResults.join(" | ")}`
            : "Team created successfully.",
          type: inviteResults.some((result) => !result.endsWith(": invited")) ? "error" : "success"
        });

      } else {
        setError(res.message || "Failed to create team.");
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-[#0d1117] border border-white/10 rounded-[2.5rem] w-full max-w-md max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
        <h2 className="text-2xl font-bold tracking-tight text-[#f2f0e4] mb-6">
          Create <span className="text-blue-400 italic">Team</span>
        </h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Team Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors"
              placeholder="e.g. Cloud9"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Team Tag</label>
            <input
              type="text"
              required
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors"
              placeholder="e.g. C9"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Logo (Optional)</label>
            <div className="flex items-center gap-4">
              {logo && (
                <img 
                  src={logo} 
                  alt="Team Logo Preview" 
                  className="w-12 h-12 rounded-xl object-cover border border-white/10"
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors resize-none h-20"
              placeholder="Tell us about your team..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Game</label>
            <select
              required
              value={gameId}
              onChange={(e) => setGameId(Number(e.target.value))}
              disabled={gamesLoading}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors disabled:opacity-50 appearance-none [&>option]:bg-[#080b0f] [&>option]:text-[#f2f0e4]"
            >
              <option value="" disabled>Select a game</option>
              {games.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Invite Players by GamerTag</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inviteGamerTag}
                onChange={(e) => setInviteGamerTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddInvite();
                  }
                }}
                className="min-w-0 flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors"
                placeholder="e.g. nova42"
              />
              <button
                type="button"
                onClick={handleAddInvite}
                className="px-4 rounded-xl bg-white/10 border border-white/10 text-xs font-bold tracking-widest uppercase text-[#f2f0e4] hover:bg-white/15 transition-colors"
              >
                Add
              </button>
            </div>

            {selectedUsersToInvite.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedUsersToInvite.map((gamerTag) => (
                  <button
                    type="button"
                    key={gamerTag}
                    onClick={() => handleRemoveInvite(gamerTag)}
                    className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-[10px] font-bold tracking-wider text-blue-300 hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300 transition-colors"
                    title="Remove invite"
                  >
                    {gamerTag} ×
                  </button>
                ))}
              </div>
            )}

            {inviteMessage && (
              <div className={`border p-3 rounded-xl text-sm ${
                inviteMessage.type === "success"
                  ? "bg-green-500/10 border-green-500/20 text-green-400"
                  : "bg-red-500/10 border-red-500/20 text-red-400"
              }`}>
                {inviteMessage.text}
              </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase text-[#f2f0e4]/60 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-blue-500 text-white text-xs font-bold tracking-widest uppercase hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20"
            >
              {loading ? "Creating..." : "Create Team"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
