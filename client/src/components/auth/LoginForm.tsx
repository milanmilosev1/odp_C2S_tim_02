import { useState } from "react";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";

export function LoginForm({ authApi }: { authApi: IAuthAPIService }) {
  const { login } = useAuth();
  const [gamerTag, setgamerTag] = useState("");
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
    <div className="w-full max-w-lg p-12 bg-[#020617] rounded-tl-[80px] rounded-br-[80px] border-2 border-l-cyan-500/50 border-r-fuchsia-500/50 border-t-white/5 border-b-white/5 shadow-[0_0_80px_-20px_rgba(34,211,238,0.2)] relative overflow-hidden group">
      
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-fuchsia-500/5 pointer-events-none"></div>

      <div className="text-center mb-10 relative z-10">
        <h1 className="text-4xl font-black tracking-tight text-white uppercase italic">
          Sign In
        </h1>
        <div className="h-1 w-20 bg-gradient-to-r from-cyan-500 to-fuchsia-500 mx-auto mt-2 rounded-full"></div>
        <p className="text-gray-400 mt-4 font-medium text-sm">Enter your credentials to continue</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-6 relative z-10">
        <div>
          <label className="block text-xs font-bold text-white/50 uppercase tracking-widest ml-4 mb-2">gamerTag</label>
          <input 
            type="text" 
            value={gamerTag} 
            onChange={e => setgamerTag(e.target.value)} 
            required
            className="w-full bg-white/5 border-2 border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all duration-300"
            placeholder="Enter gamerTag" 
          />
        </div>
        
        <div>
          <label className="block text-xs font-bold text-white/50 uppercase tracking-widest ml-4 mb-2">Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required
            className="w-full bg-white/5 border-2 border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-500/10 transition-all duration-300"
            placeholder="Enter password" 
          />
        </div>

        <div className="pt-4">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-cyan-500 to-fuchsia-600 hover:from-cyan-400 hover:to-fuchsia-500 text-white font-black rounded-2xl py-5 text-lg uppercase tracking-tighter shadow-[0_10px_30px_-10px_rgba(34,211,238,0.5)] active:scale-95 transition-all duration-200"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>
      </form>

      <div className="text-center text-sm mt-10 text-gray-500 font-medium">
        Don't have an account?{" "}
        <a href="/register" className="text-white hover:text-cyan-400 transition-colors underline decoration-fuchsia-500 underline-offset-4">
          Create account
        </a>
      </div>
    </div>
  );
}