import { useContext, useEffect, useState } from "react";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { TeamDetails } from "../../types/landing/types";
import { Spinner } from "../../components/ui/UI";
import AuthContext from "../../contexts/auth/AuthContext";

type PopupMessage = {
  text: string;
  type: "success" | "error";
};

export function TeamDetailsModal({
  teamId,
  isOpen,
  onClose,
  onTeamDeleted,
}: {
  teamId?: string;
  isOpen: boolean;
  onClose: () => void;
  onTeamDeleted?: (teamId: string) => void;
}) {
  const authContext = useContext(AuthContext);
  const [team, setTeam] = useState<TeamDetails>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [inviteError, setInviteError] = useState<string>();
  const [searchGamerTag, setSearchGamerTag] = useState<string>("");
  const [isInviting, setIsInviting] = useState(false);
  const [canInvite, setCanInvite] = useState(false);
  const [confirmActionType, setConfirmActionType] = useState<string>();
  const [selectedMemberId, setSelectedMemberId] = useState<number>();
  const [isProcessing, setIsProcessing] = useState(false);
  const [popupMessage, setPopupMessage] = useState<PopupMessage>();

  // Get current user from auth context
  const currentUserId = authContext?.user?.id;
  
  // Find captain member
  const captainMember = team?.membersList?.find(m => m.role?.toLowerCase() === "captain");
  const isCaptain = currentUserId && captainMember?.id === currentUserId;
  const isRegularMember = currentUserId && team?.membersList?.some(m => m.id === currentUserId);

  const showPopup = (text: string, type: "success" | "error") => {
    setPopupMessage({ text, type });
    window.setTimeout(() => setPopupMessage(undefined), 3500);
  };

  useEffect(() => {
    if (isOpen && teamId) {
      setLoading(true);
      setError(undefined);
      setInviteError(undefined);
      setSearchGamerTag("");
      setCanInvite(false);
      setConfirmActionType(undefined);
      setSelectedMemberId(undefined);
      
      Promise.all([
        teamsApi.getById(teamId),
        teamsApi.canInvite(Number(teamId))
      ]).then(([resTeam, permissionRes]) => {
        if (resTeam.success && resTeam.data) {
          setTeam(resTeam.data);
        } else {
          setError(resTeam.message || "Failed to load team details.");
        }
        setCanInvite(Boolean(permissionRes.success && permissionRes.data));
      }).catch(() => {
        setError("An unexpected error occurred.");
      }).finally(() => {
        setLoading(false);
      });
    } else {
      setTeam(undefined);
    }
  }, [isOpen, teamId]);

  const handleInvite = async () => {
     if (!searchGamerTag || !teamId) return;
     setIsInviting(true);
     setInviteError(undefined);
     
     try {
        const trimmedGamerTag = searchGamerTag.trim();

        if (team?.membersList?.some(m => m.gamerTag.toLowerCase() === trimmedGamerTag.toLowerCase())) {
           setInviteError("User is already in the team.");
           return;
        }

        const res = await teamsApi.inviteByGamerTag(Number(teamId), trimmedGamerTag);
        if (res.success) {
           setSearchGamerTag("");
           showPopup("Invitation sent!", "success");
        } else {
           setInviteError(res.message || "Failed to invite user");
        }
     } catch {
        setInviteError("Unexpected error during invite");
     } finally {
        setIsInviting(false);
     }
  };

  const handleRemoveMember = async (memberId: number) => {
    if (!teamId) return;
    setIsProcessing(true);
    try {
      const res = await teamsApi.removeMember(Number(teamId), memberId);
      if (res.success) {
        // Remove member from local state
        setTeam(prev => prev ? {
          ...prev,
          membersList: prev.membersList?.filter(m => m.id !== memberId)
        } : undefined);
        showPopup("Member removed successfully!", "success");
      } else {
        showPopup(res.message || "Failed to remove member", "error");
      }
    } catch {
      showPopup("Error removing member", "error");
    } finally {
      setIsProcessing(false);
      setConfirmActionType(undefined);
      setSelectedMemberId(undefined);
    }
  };

  const handleTransferCaptaincy = async (newCaptainId: number) => {
    if (!teamId) return;
    setIsProcessing(true);
    try {
      const res = await teamsApi.transferCaptaincy(Number(teamId), newCaptainId);
      if (res.success) {
        setTeam(prev => prev ? {
          ...prev,
          membersList: prev.membersList?.map(m => ({
            ...m,
            role: m.id === newCaptainId ? "captain" : m.id === currentUserId ? "member" : m.role
          }))
        } : undefined);
        setCanInvite(false);
        showPopup("Captaincy transferred successfully!", "success");
      } else {
        showPopup(res.message || "Failed to transfer captaincy", "error");
      }
    } catch {
      showPopup("Error transferring captaincy", "error");
    } finally {
      setIsProcessing(false);
      setConfirmActionType(undefined);
      setSelectedMemberId(undefined);
    }
  };

  const handleDeleteTeam = async () => {
    if (!teamId) return;
    setIsProcessing(true);
    try {
      const res = await teamsApi.deleteTeam(Number(teamId));
      if (res.success) {
        onTeamDeleted?.(String(teamId));
        showPopup("Team deleted successfully!", "success");
        window.setTimeout(onClose, 900);
      } else {
        showPopup(res.message || "Failed to delete team", "error");
      }
    } catch {
      showPopup("Error deleting team", "error");
    } finally {
      setIsProcessing(false);
      setConfirmActionType(undefined);
    }
  };

  const handleLeaveTeam = async () => {
    if (!teamId || !currentUserId) return;
    setIsProcessing(true);
    try {
      const res = await teamsApi.removeMember(Number(teamId), currentUserId);
      if (res.success) {
        showPopup("You left the team successfully!", "success");
        window.setTimeout(onClose, 900);
      } else {
        showPopup(res.message || "Failed to leave team", "error");
      }
    } catch {
      showPopup("Error leaving team", "error");
    } finally {
      setIsProcessing(false);
      setConfirmActionType(undefined);
    }
  };

  if (!isOpen) return <></>;

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
      {popupMessage && (
        <div className="fixed top-6 right-6 z-400 max-w-sm rounded-2xl border border-white/10 bg-[#0d1117] px-5 py-4 shadow-2xl shadow-black/40 backdrop-blur-md">
          <div className="flex items-start gap-3">
            <div className={`mt-1 h-2.5 w-2.5 rounded-full ${popupMessage.type === "success" ? "bg-emerald-400" : "bg-red-400"}`} />
            <div>
              <p className={`text-[10px] font-black uppercase tracking-[0.24em] ${popupMessage.type === "success" ? "text-emerald-400" : "text-red-400"}`}>
                {popupMessage.type === "success" ? "Success" : "Error"}
              </p>
              <p className="mt-1 text-sm font-medium text-[#f2f0e4]/85">{popupMessage.text}</p>
            </div>
          </div>
        </div>
      )}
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
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-[#f2f0e4]">{member.gamerTag}</span>
                          <span className="text-[10px] text-white/40 uppercase tracking-wider">{member.role || "Member"}</span>
                        </div>
                        
                        {/* Captain Actions */}
                        {isCaptain && member.id !== currentUserId && (
                          <div className="flex gap-2">
                            {member.role?.toLowerCase() !== "captain" && (
                              <>
                                <button
                                  onClick={() => {
                                    setConfirmActionType("remove");
                                    setSelectedMemberId(member.id);
                                  }}
                                  disabled={isProcessing}
                                  className="px-3 py-1 rounded-lg bg-red-500/10 text-red-400 text-[10px] font-bold tracking-widest uppercase hover:bg-red-500/20 focus:outline-none disabled:opacity-50 transition-colors border border-red-500/20"
                                >
                                  Remove
                                </button>
                                <button
                                  onClick={() => {
                                    setConfirmActionType("transfer");
                                    setSelectedMemberId(member.id);
                                  }}
                                  disabled={isProcessing}
                                  className="px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 text-[10px] font-bold tracking-widest uppercase hover:bg-amber-500/20 focus:outline-none disabled:opacity-50 transition-colors border border-amber-500/20"
                                >
                                  Make Captain
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {canInvite && (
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
              )}

            </div>

            <div className="pt-6 mt-2 border-t border-white/10 flex justify-end gap-3">
              {/* Delete Team Button (Captain Only) */}
              {isCaptain && (
                <button
                  onClick={() => setConfirmActionType("deleteTeam")}
                  disabled={isProcessing}
                  className="px-6 py-3 rounded-xl bg-red-600 text-white text-xs font-black tracking-widest uppercase hover:bg-red-700 focus:outline-none disabled:opacity-50 transition-all shadow-lg shadow-red-500/20"
                >
                  Delete Team
                </button>
              )}

              {/* Leave Team Button (Regular Members Only) */}
              {isRegularMember && !isCaptain && (
                <button
                  onClick={() => setConfirmActionType("leave")}
                  disabled={isProcessing}
                  className="px-6 py-3 rounded-xl bg-orange-600 text-white text-xs font-black tracking-widest uppercase hover:bg-orange-700 focus:outline-none disabled:opacity-50 transition-all shadow-lg shadow-orange-500/20"
                >
                  Leave Team
                </button>
              )}

              <button
                onClick={onClose}
                disabled={isProcessing}
                className="px-8 py-3 rounded-xl bg-[#f2f0e4] text-[#080b0f] text-xs font-black tracking-widest uppercase hover:bg-white transition-all shadow-lg hover:shadow-white/20 disabled:opacity-50"
              >
                Close
              </button>
            </div>

            {/* Confirmation Dialog */}
            {confirmActionType && (
              <div className="fixed inset-0 z-300 flex items-center justify-center p-4">
                <div 
                  className="absolute inset-0 bg-black/60 backdrop-blur-md" 
                  onClick={() => {
                    setConfirmActionType(undefined);
                    setSelectedMemberId(undefined);
                  }}
                />
                
                <div className="relative bg-[#0d1117] border border-white/10 rounded-2xl p-6 max-w-sm shadow-2xl">
                  {confirmActionType === "remove" && selectedMemberId && (
                    <>
                      <h3 className="text-lg font-bold text-[#f2f0e4] mb-2">Remove Member?</h3>
                      <p className="text-sm text-[#f2f0e4]/70 mb-6">
                        Are you sure you want to remove this member from the team? This action cannot be undone.
                      </p>
                      <div className="flex gap-3 justify-end">
                        <button
                          onClick={() => {
                            setConfirmActionType(undefined);
                            setSelectedMemberId(undefined);
                          }}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-white/10 text-[#f2f0e4] text-xs font-bold uppercase hover:bg-white/20 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleRemoveMember(selectedMemberId)}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-red-500 text-white text-xs font-bold uppercase hover:bg-red-600 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          {isProcessing ? "..." : "Remove"}
                        </button>
                      </div>
                    </>
                  )}

                  {confirmActionType === "transfer" && selectedMemberId && (
                    <>
                      <h3 className="text-lg font-bold text-[#f2f0e4] mb-2">Transfer Captaincy?</h3>
                      <p className="text-sm text-[#f2f0e4]/70 mb-6">
                        Are you sure you want to transfer captaincy to this member? You will become a regular member.
                      </p>
                      <div className="flex gap-3 justify-end">
                        <button
                          onClick={() => {
                            setConfirmActionType(undefined);
                            setSelectedMemberId(undefined);
                          }}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-white/10 text-[#f2f0e4] text-xs font-bold uppercase hover:bg-white/20 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleTransferCaptaincy(selectedMemberId)}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-amber-500 text-white text-xs font-bold uppercase hover:bg-amber-600 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          {isProcessing ? "..." : "Transfer"}
                        </button>
                      </div>
                    </>
                  )}

                  {confirmActionType === "deleteTeam" && (
                    <>
                      <h3 className="text-lg font-bold text-[#f2f0e4] mb-2">Delete Team?</h3>
                      <p className="text-sm text-[#f2f0e4]/70 mb-2">
                        Are you sure you want to delete this team? This action is permanent and cannot be undone.
                      </p>
                      <p className="text-xs text-red-400 mb-6">
                        All team data, members, and registrations will be deleted.
                      </p>
                      <div className="flex gap-3 justify-end">
                        <button
                          onClick={() => setConfirmActionType(undefined)}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-white/10 text-[#f2f0e4] text-xs font-bold uppercase hover:bg-white/20 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleDeleteTeam}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold uppercase hover:bg-red-700 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          {isProcessing ? "..." : "Delete"}
                        </button>
                      </div>
                    </>
                  )}

                  {confirmActionType === "leave" && (
                    <>
                      <h3 className="text-lg font-bold text-[#f2f0e4] mb-2">Leave Team?</h3>
                      <p className="text-sm text-[#f2f0e4]/70 mb-6">
                        Are you sure you want to leave this team? You can request an invitation to rejoin later.
                      </p>
                      <div className="flex gap-3 justify-end">
                        <button
                          onClick={() => setConfirmActionType(undefined)}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-white/10 text-[#f2f0e4] text-xs font-bold uppercase hover:bg-white/20 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleLeaveTeam}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-orange-500 text-white text-xs font-bold uppercase hover:bg-orange-600 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                          {isProcessing ? "..." : "Leave"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        ) : <></>}
      </div>
    </div>
  );
}


