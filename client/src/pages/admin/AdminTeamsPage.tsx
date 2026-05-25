import { useEffect, useState } from "react";
import { PageHeader, Table, TableHead, Empty, ErrorBox, Spinner } from "../../components/ui/UI";
import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { TeamDetails } from "../../types/landing/types";

const TEAMS_BASE = import.meta.env.VITE_API_URL + "/teams";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};


function MembersModal({ team, onClose }: { team: TeamDetails; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              {team.logo ? (
                <img src={team.logo} alt={team.name} className="w-12 h-12 rounded-full object-cover border border-white/5" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-lg font-bold text-white/60">{team.name[0]?.toUpperCase()}</div>
              )}
              <div>
                <h3 className="text-xl font-semibold text-white">{team.name}</h3>
                <p className="text-blue-400 text-xs font-bold tracking-widest uppercase mt-1">[{team.tag}]</p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/30 hover:text-white transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>

        {team.description && (
          <p className="text-white/40 text-sm border-b border-white/5 pb-4">{team.description}</p>
        )}

        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-3">Members</p>
          {!team.membersList || team.membersList.length === 0 ? (
            <p className="text-white/20 text-sm italic">No members found.</p>
          ) : (
            <div className="space-y-2">
              {team.membersList.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-600/20 border border-blue-500/20 flex items-center justify-center">
                      <span className="text-xs text-blue-400 font-bold">{m.gamerTag[0]?.toUpperCase()}</span>
                    </div>
                    <span className="text-white text-sm">{m.gamerTag}</span>
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-widest ${
                    m.role === "captain" ? "text-yellow-400" : "text-white/30"
                  }`}>
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors text-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}


export default function AdminTeamsPage() {
  const [teams,        setTeams]        = useState<TeamDetails[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [selected,     setSelected]     = useState<TeamDetails | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await axios.get<{ success: boolean; data: TeamDetails[]; message?: string }>(
          TEAMS_BASE,
          { headers: authHeader() }
        );
        if (res.data.success) setTeams(res.data.data ?? []);
        else setError(res.data.message || "Failed to load teams");
      } catch (e) {
        setError(axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? "Server error" : "Connection error");
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

  const handleViewMembers = async (team: TeamDetails) => {
    setLoadingDetail(true);
    try {
      const res = await axios.get<{ success: boolean; data: TeamDetails; message?: string }>(
        `${TEAMS_BASE}/${team.id}`,
        { headers: authHeader() }
      );
      if (res.data.success) setSelected(res.data.data);
    } catch {
      setSelected(team);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Admin" title="Applied Teams" />

      {error && <ErrorBox message={error} />}

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
        <h3 className="text-lg font-medium text-white mb-2">Teams Overview</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          View all teams registered on the platform. Admins have read-only access to team data — management remains with team captains.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner size={24} />
          </div>
        ) : teams.length === 0 ? (
          <Empty message="No teams found." />
        ) : (
          <Table>
            <TableHead columns={["ID", "Name", "Tag", "Members", "Actions"]} />
            <tbody>
              {teams.map((team) => (
                <tr key={team.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3.5 text-white/50 text-sm font-mono">#{team.id}</td>
                  <td className="px-5 py-3.5 text-white text-sm font-medium">
                    <div className="flex items-center gap-3">
                      {team.logo ? (
                        <img src={team.logo} alt={team.name} className="w-8 h-8 rounded-full object-cover border border-white/5" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-sm font-bold text-white/60">{team.name[0]?.toUpperCase()}</div>
                      )}
                      <span className="truncate">{team.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-blue-400 text-xs font-bold tracking-widest uppercase bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md">
                      {team.tag}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-white/50 text-sm">{team.members}</td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => handleViewMembers(team)}
                      disabled={loadingDetail}
                      className="px-3 py-1 rounded-lg text-xs font-medium border border-white/10 text-white/50 hover:border-white/20 hover:text-white transition-colors disabled:opacity-30"
                    >
                      View Members
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>

      {selected && (
        <MembersModal team={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
