import { useState, useEffect } from "react";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { Game } from "../../types/landing/types";
import type { UserDto } from "../../models/user/UserTypes";
import { useAuth } from "../../hooks/auth/useAuthHook";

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
  
  const [allUsers, setAllUsers] = useState<UserDto[]>([]);
  const [selectedUsersToInvite, setSelectedUsersToInvite] = useState<UserDto[]>([]);
  const [searchGamerTag, setSearchGamerTag] = useState<string>("");
  const [inviteError, setInviteError] = useState<string | null>(null);
  
  const { user: currentUser } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setGamesLoading(true);
      gamesApi.getAll().then((res) => {
        if (res.success && res.data) {
          setGames(res.data);
          if (res.data.length > 0) setGameId(parseInt(res.data[0].id));
        }
      }).finally(() => setGamesLoading(false));
      
      usersApi.getAll().then((res) => {
          if (res.success && res.data) {
             setAllUsers(res.data.filter(u => u.id !== currentUser?.id));
          }
      });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameId) {
      setError("Please select a game.");
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const res = await teamsApi.create({ 
        name, 
        tag, 
        logo, 
        description, 
        gameId: Number(gameId) 
      });
      if (res.success && res.data) {
        // Invite selected users
        const createdTeamId = Number(res.data.id);
        for (const u of selectedUsersToInvite) {
           await teamsApi.invite(createdTeamId, u.id).catch(err => console.error("Invite failed", err));
        }

        onSuccess();
        onClose();
        setName("");
        setTag("");
        setLogo("");
        setDescription("");
        setGameId(games.length > 0 ? parseInt(games[0].id) : "");
        setSelectedUsersToInvite([]);
        setSearchGamerTag("");
        setInviteError(null);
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
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-[#0d1117] border border-white/10 rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl">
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

          <div className="space-y-2">
            <label className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Invite Members (Optional)</label>
            {inviteError && (
               <div className="mb-2 text-xs text-red-400 bg-red-500/10 p-2 rounded-lg border border-red-500/20">{inviteError}</div>
            )}
            <div className="flex gap-2">
               <input
                  type="text"
                  placeholder="Enter gamerTag to invite..."
                  value={searchGamerTag}
                  onChange={(e) => setSearchGamerTag(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors"
               />
               <button
                  type="button"
                  onClick={() => {
                     setInviteError(null);
                     if (!searchGamerTag.trim()) return;
                     const selected = allUsers.find(u => u.gamerTag.toLowerCase() === searchGamerTag.toLowerCase().trim());
                     if (!selected) {
                        setInviteError("User with that gamerTag not found.");
                     } else if (selectedUsersToInvite.some(u => u.id === selected.id)) {
                        setInviteError("User is already in the invite list.");
                     } else {
                        setSelectedUsersToInvite([...selectedUsersToInvite, selected]);
                        setSearchGamerTag("");
                     }
                  }}
                  className="px-6 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold tracking-widest uppercase hover:bg-white/20 transition-all font-bold"
               >
                  Add
               </button>
            </div>
            {selectedUsersToInvite.length > 0 && (
               <div className="flex flex-wrap gap-2 mt-3">
                  {selectedUsersToInvite.map(u => (
                     <div key={u.id} className="flex items-center gap-2 bg-blue-500/20 text-blue-300 text-xs px-3 py-1.5 rounded-lg border border-blue-500/30">
                        <span>{u.gamerTag}</span>
                        <button type="button" onClick={() => setSelectedUsersToInvite(prev => prev.filter(x => x.id !== u.id))} className="hover:text-red-400 font-bold ml-1">
                           &times;
                        </button>
                     </div>
                  ))}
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