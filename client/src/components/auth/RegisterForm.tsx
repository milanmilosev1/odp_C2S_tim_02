import { useState } from "react";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";

export function RegisterForm({ authApi }: { authApi: IAuthAPIService }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ fullName: "", username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => 
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); 
    setError(""); 
    setLoading(true);
    // Prosleđujemo "user" kao role, baš kao u tvom originalnom kodu
    const res = await authApi.register(form.username, form.email, form.password, "user");
    setLoading(false);
    if (!res.success || !res.data) { 
      setError(res.message ?? "Registration failed"); 
      return; 
    }
    login(res.data);
  };

  return (
    
    <div className="w-full max-w-lg p-12 bg-[#020617] rounded-tl-[80px] rounded-br-[80px] border-2 border-l-cyan-500/50 border-r-fuchsia-500/50 border-t-white/5 border-b-white/5 shadow-[0_0_80px_-20px_rgba(34,211,238,0.2)] relative overflow-hidden group">
      
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-fuchsia-500/5 pointer-events-none"></div>

      <div className="text-center mb-10 relative z-10">
        <h1 className="text-4xl font-black tracking-tight text-white uppercase italic">
          Register
        </h1>
        <div className="h-1 w-20 bg-gradient-to-r from-cyan-500 to-fuchsia-500 mx-auto mt-2 rounded-full"></div>
        <p className="text-gray-400 mt-4 font-medium text-sm">Join us and get started</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-5 relative z-10">
        {(["username", "email", "password"] as const).map((field) => (
          <div key={field}>
            <label className="block text-xs font-bold text-white/50 uppercase tracking-widest ml-4 mb-2 capitalize">
              {field}
            </label>
            <input
              type={field === "password" ? "password" : field === "email" ? "email" : "text"}
              value={form[field]} 
              onChange={set(field)} 
              required
              className={`w-full bg-white/5 border-2 border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none transition-all duration-300 
                ${field === 'username' ? 'focus:border-cyan-500 focus:ring-cyan-500/10' : 
                  field === 'email' ? 'focus:border-white/40 focus:ring-white/5' : 
                  'focus:border-fuchsia-500 focus:ring-fuchsia-500/10'}`}
              placeholder={field === "password" ? "••••••••" : `Enter your ${field}`} 
            />
          </div>
        ))}

        <div className="pt-6">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-cyan-500 to-fuchsia-600 hover:from-cyan-400 hover:to-fuchsia-500 text-white font-black rounded-2xl py-5 text-lg uppercase tracking-tighter shadow-[0_10px_30px_-10px_rgba(34,211,238,0.5)] active:scale-95 transition-all duration-200"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </div>
      </form>

      <div className="text-center text-sm mt-10 text-gray-500 font-medium relative z-10">
        Already have an account?{" "}
        <a href="/login" className="text-white hover:text-cyan-400 transition-colors underline decoration-fuchsia-500 underline-offset-4">
          Sign In
        </a>
      </div>
    </div>
  );
}