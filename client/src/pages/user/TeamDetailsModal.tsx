import { useEffect, useState } from "react";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { TeamDetails } from "../../types/landing/types";
import type { UserDto } from "../../models/user/UserTypes";
import { Spinner } from "../../components/ui/UI";
import { useAuth } from "../../hooks/auth/useAuthHook";

export function TeamDetailsModal({
  teamId,
  isOpen,
  onClose,
}: {
  teamId: string | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [team, setTeam] = useState<TeamDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  
  const { user: currentUser } = useAuth();
  const [allUsers, setAllUsers] = useState<UserDto[]>([]);
  const [searchGamerTag, setSearchGamerTag] = useState<string>("");
  const [isInviting, setIsInviting] = useState(false);

  useEffect(() => {
    if (isOpen && teamId) {
      setLoading(true);
      setError(null);
      setInviteError(null);
      setSearchGamerTag("");
      
      Promise.all([
        teamsApi.getById(teamId),
        usersApi.getAll()
      ]).then(([resTeam, resUsers]) => {
        if (resTeam.success && resTeam.data) {
          setTeam(resTeam.data);
        } else {
          setError(resTeam.message || "Failed to load team details.");
        }
        
        if (resUsers.success && resUsers.data) {
           setAllUsers(resUsers.data.filter(u => u.id !== currentUser?.id));
        }
      }).catch(() => {
        setError("An unexpected error occurred.");
      }).finally(() => {
        setLoading(false);
      });
    } else {
      setTeam(null);
    }
  }, [isOpen, teamId]);

  const handleInvite = async () => {
     if (!searchGamerTag || !teamId) return;
     setIsInviting(true);
     setInviteError(null);
     
     try {
        const foundUser = allUsers.find(u => u.gamerTag.toLowerCase() === searchGamerTag.toLowerCase().trim());
        
        if (!foundUser) {
           setInviteError("User with that gamerTag not found.");
           setIsInviting(false);
           return;
        }

        if (team?.membersList?.some(m => Number(m.id) === foundUser.id)) {
           setInviteError("User is already in the team.");
           setIsInviting(false);
           return;
        }

        const res = await teamsApi.invite(Number(teamId), foundUser.id);
        if (res.success) {
           setSearchGamerTag("");
           // Optionally refetch team details to reflect pending invites immediately if backend supports it
           alert("Invitation sent!");
        } else {
           setInviteError(res.message || "Failed to invite user");
        }
     } catch {
        setInviteError("Unexpected error during invite");
     } finally {
        setIsInviting(false);
     }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-[#0d1117] border border-white/10 rounded-[2.5rem] w-full max-w-lg p-8 shadow-2xl flex flex-col max-h-[90vh]">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Spinner size={32} /></div>
        ) : error ? (
          <div className="text-center py-10">
            <div className="text-red-400 mb-4">{error}</div>
            <button onClick={onClose} className="px-6 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20">Close</button>
          </div>
        ) : team ? (
          <>
            {/* Header / Logo */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 rounded-3xl bg-black/50 border border-white/10 flex items-center justify-center overflow-hidden mb-4 shadow-inner">
                {team.logo ? (
                  <img src={team.logo} alt={team.tag} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-black text-white/20 select-none">
                    {team.tag.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-[#f2f0e4]">
                {team.name}
              </h2>
              <span className="text-xs text-blue-400 font-bold tracking-widest uppercase mt-2 bg-blue-500/10 px-3 py-1 rounded-md">
                [{team.tag}]
              </span>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-6">
              {team.description && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <h4 className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase mb-2">Description</h4>
                  <p className="text-sm text-[#f2f0e4]/80 leading-relaxed">{team.description}</p>
                </div>
              )}

              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase">Members</h4>
                  <span className="text-xs bg-white/10 px-2 py-1 rounded-md text-white/70">{team.membersList?.length || 0}</span>
                </div>
                
                <div className="space-y-2">
                  {(!team.membersList || team.membersList.length === 0) ? (
                    <p className="text-xs text-white/30 italic text-center py-4">No members found</p>
                  ) : (
                    team.membersList.map(member => (
                      <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
                        <span className="text-sm font-bold text-[#f2f0e4]">{member.gamerTag}</span>
                        <span className="text-[10px] text-white/40 uppercase tracking-wider">{member.role}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Invite Section */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                 <h4 className="text-[10px] font-bold tracking-widest text-[#f2f0e4]/50 uppercase mb-4">Invite New Players</h4>
                 {inviteError && (
                    <div className="mb-3 text-xs text-red-400 bg-red-500/10 p-2 rounded-lg border border-red-500/20">{inviteError}</div>
                 )}
                 <div className="flex items-center gap-2">
                    <input
                       type="text"
                       placeholder="Enter gamerTag..."
                       value={searchGamerTag}
                       onChange={(e) => setSearchGamerTag(e.target.value)}
                       disabled={isInviting}
                       className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-[#f2f0e4] focus:outline-none focus:border-blue-500/50 transition-colors"
                    />
                    <button
                       onClick={handleInvite}
                       disabled={!searchGamerTag || isInviting}
                       className="px-6 py-2.5 rounded-xl bg-blue-500 text-white text-xs font-bold tracking-widest uppercase hover:bg-blue-400 focus:outline-none disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20"
                    >
                       {isInviting ? "..." : "Invite"}
                    </button>
                 </div>
              </div>

            </div>

            <div className="pt-6 mt-2 border-t border-white/10 flex justify-end">
              <button
                onClick={onClose}
                className="px-8 py-3 rounded-xl bg-[#f2f0e4] text-[#080b0f] text-xs font-black tracking-[0.1em] uppercase hover:bg-white transition-all shadow-lg hover:shadow-white/20"
              >
                Close
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}