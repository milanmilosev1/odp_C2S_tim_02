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
    <main className="min-h-screen bg-[#080808] flex items-center justify-center px-4 relative">
      <Link
        to="/"
        className="absolute left-6 top-6 text-sm text-white/40 hover:text-white/70 transition-colors"
      >
        ← Back to home page
      </Link>
      <RegisterForm authApi={authApi} />
    </main>
  );
}
