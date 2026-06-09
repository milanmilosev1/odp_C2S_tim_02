import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RegisterForm } from "../../components/auth/RegisterForm";
import { authApi } from "../../api_services/auth/AuthAPIService";
import { useAuth } from "../../hooks/auth/useAuthHook";

export default function RegisterPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    navigate(user.role === "admin" ? "/admin" : "/dashboard");
  }, [isAuthenticated, user, navigate]);

  return (
    <main className="min-h-screen bg-[#080b0f] text-[#f2f0e4] flex items-center justify-center px-4 py-10 relative overflow-hidden font-['Space_Grotesk',sans-serif]">
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-24 h-144 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.18),rgba(56,189,248,0)_70%)] blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-52 -right-28 h-160 w-180 rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.12),rgba(16,185,129,0)_70%)] blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/10" />

      <Link
        to="/"
        className="absolute left-6 top-6 z-10 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#f2f0e4]/50 hover:border-blue-500/40 hover:text-blue-400 transition-colors"
      >
        Back Home
      </Link>

      <section className="relative z-10 w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/10 bg-[#0d1117]/90 shadow-2xl shadow-black/40 backdrop-blur-md">
        <RegisterForm authApi={authApi} />
      </section>
    </main>
  );
}
