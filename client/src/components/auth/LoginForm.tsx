import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";

export function LoginForm({ authApi }: { authApi: IAuthAPIService }) {
  const { login } = useAuth();
  const [gamerTag, setGamerTag] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await authApi.login(gamerTag, password);
    setLoading(false);
    if (!res.success || !res.data) {
      setError(res.message ?? "Invalid credentials");
      return;
    }
    login(res.data);
  };

  return (
    <div className="w-full p-8 sm:p-10 lg:p-12">
      <div className="mb-10">
        <p className="text-[10px] font-black uppercase tracking-[0.32em] text-blue-400">Account access</p>
        <h2 className="mt-3 text-3xl font-black uppercase tracking-tight text-[#f2f0e4]">
          Sign In
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#f2f0e4]/45">
          Use your gamer tag and password to continue.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.22em] text-[#f2f0e4]/35">
            Gamer Tag
          </label>
          <input
            type="text"
            value={gamerTag}
            onChange={(e) => setGamerTag(e.target.value)}
            required
            className="w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-sm font-semibold text-[#f2f0e4] placeholder:text-white/20 outline-none transition-all focus:border-blue-500/60 focus:bg-black/35 focus:ring-4 focus:ring-blue-500/10"
            placeholder="Enter gamer tag"
          />
        </div>

        <div>
          <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.22em] text-[#f2f0e4]/35">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-sm font-semibold text-[#f2f0e4] placeholder:text-white/20 outline-none transition-all focus:border-blue-500/60 focus:bg-black/35 focus:ring-4 focus:ring-blue-500/10"
            placeholder="Enter password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-[#f2f0e4] px-5 py-4 text-xs font-black uppercase tracking-[0.18em] text-[#080b0f] shadow-lg shadow-black/25 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-[#f2f0e4]/45">
        Don't have an account?{" "}
        <Link to="/register" className="font-bold text-blue-400 hover:text-blue-300 transition-colors">
          Create account
        </Link>
      </div>
    </div>
  );
}
