import { useEffect, useState } from "react";
import { PageHeader, Table, TableHead, RoleBadge, Empty, ErrorBox, SuccessBox, Spinner } from "../../components/ui/UI";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { UserDto } from "../../models/user/UserTypes";

function RoleModal({
  user,
  onClose,
  onSaved,
}: {
  user: UserDto;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [role, setRole] = useState(user.role);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setSaving(true);
    setError("");
    const res = await usersApi.changeRole(user.id, role);
    setSaving(false);
    if (res.success) {
      onSaved();
    } else {
      setError(res.message || "Failed to change role.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-8 w-full max-w-sm shadow-2xl space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-white">Change Role</h2>
          <p className="text-white/40 text-sm mt-1">
            User: <span className="text-white font-medium">{user.gamerTag}</span>
          </p>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
          >
            <option className="bg-black" value="user">User</option>
            <option className="bg-black" value="admin">Admin</option>
          </select>
        </div>

        {error && (
          <div className="border border-red-500/20 bg-red-500/10 text-red-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || role === user.role}
            className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors disabled:opacity-40 flex items-center gap-2"
          >
            {saving ? <Spinner size={14} /> : <></>}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [roleTarget, setRoleTarget] = useState<UserDto>();

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    const res = await usersApi.getAll();
    if (res.success) setUsers(res.data ?? []);
    else setError(res.message || "Failed to load users");
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleSaved = async () => {
    setRoleTarget(undefined);
    setSuccess("User role updated successfully.");
    await fetchUsers();
    setTimeout(() => setSuccess(""), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Admin" title="Users" />

      {error && <ErrorBox message={error} />}
      {success && <SuccessBox message={success} />}

      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 min-h-[400px]">
        <h3 className="text-lg font-medium text-white mb-2">All Users</h3>
        <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">
          View all registered accounts. Admins can change user roles.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner size={24} />
          </div>
        ) : users.length === 0 && !error ? (
          <Empty message="No users found" />
        ) : (
          <Table>
            <TableHead columns={["ID", "Gamer Tag", "Email", "Role", "Status", "Actions"]} />
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3.5 text-white/50 text-sm font-mono">#{u.id}</td>
                  <td className="px-5 py-3.5 text-white text-sm font-medium">{u.gamerTag}</td>
                  <td className="px-5 py-3.5 text-white/40 text-sm">{u.email}</td>
                  <td className="px-5 py-3.5"><RoleBadge role={u.role} /></td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-medium px-2 py-1 rounded-lg border ${
                      u.isActive
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                        : "text-white/30 bg-white/5 border-white/10"
                    }`}>
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => setRoleTarget(u)}
                      className="px-3 py-1 rounded-lg text-xs font-medium border border-white/10 text-white/50 hover:border-white/20 hover:text-white transition-colors"
                    >
                      Change Role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>

      {roleTarget && (
        <RoleModal
          user={roleTarget}
          onClose={() => setRoleTarget(undefined)}
          onSaved={handleRoleSaved}
        />
      )}
    </div>
  );
}
