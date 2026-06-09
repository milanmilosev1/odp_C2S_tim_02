import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";

export function RegisterForm({ authApi }: { authApi: IAuthAPIService }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ fullName: "", gamerTag: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await authApi.register(form.gamerTag, form.email, form.password, "user", form.fullName);
    setLoading(false);

    if (!res.success || !res.data) {
      setError(res.message ?? "Registration failed");
      return;
    }
    login(res.data);
  };

  const labels: Record<keyof typeof form, string> = {
    fullName: "Full Name",
    gamerTag: "Gamer Tag",
    email: "Email",
    password: "Password"
  };

  return (
    <div className="w-full p-8 sm:p-10 lg:p-12">
      <div className="mb-8">
        <p className="text-[10px] font-black uppercase tracking-[0.32em] text-blue-400">New player</p>
        <h2 className="mt-3 text-3xl font-black uppercase tracking-tight text-[#f2f0e4]">
          Create Account
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#f2f0e4]/45">
          Set up your profile and enter the tournament hub.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        {(["fullName", "gamerTag", "email", "password"] as const).map((field) => (
          <div key={field}>
            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.22em] text-[#f2f0e4]/35">
              {labels[field]}
            </label>
            <input
              type={field === "password" ? "password" : field === "email" ? "email" : "text"}
              value={form[field]}
              onChange={set(field)}
              required
              className="w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-3.5 text-sm font-semibold text-[#f2f0e4] placeholder:text-white/20 outline-none transition-all focus:border-blue-500/60 focus:bg-black/35 focus:ring-4 focus:ring-blue-500/10"
              placeholder={field === "password" ? "Enter password" : `Enter ${labels[field].toLowerCase()}`}
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-[#f2f0e4] px-5 py-4 text-xs font-black uppercase tracking-[0.18em] text-[#080b0f] shadow-lg shadow-black/25 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <div className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-[#f2f0e4]/45">
        Already have an account?{" "}
        <Link to="/login" className="font-bold text-blue-400 hover:text-blue-300 transition-colors">
          Sign In
        </Link>
      </div>
    </div>
  );
}
