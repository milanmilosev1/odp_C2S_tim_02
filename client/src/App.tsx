import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/protected_route/ProtectedRoute";
import { useAuth } from "./hooks/auth/useAuthHook";

import LoginPage    from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import NotFoundPage from "./pages/not_found/NotFoundPage";
import LandingPage from "./pages/landing/LandingPage";
import TournamentsPage from "./pages/landing/TournamentsPage";
import GamesPage from "./pages/landing/GamesPage";
import TeamsPage from "./pages/landing/TeamsPage";

import UserDashboard from "./pages/user/UserDashboard";
import UserTournamentsPage from "./pages/user/UserTournamentsPage";
import UserWatchlistPage from "./pages/user/UserWatchlistPage";
import UserTeamsPage from "./pages/user/UserTeamsPage";
import UserProfilePage from "./pages/user/UserProfilePage";
import UserGamesPage from "./pages/user/UserGamesPage";
import TeamPublicPage from "./pages/teamPublicPage/TeamPublicPage";
import MatchDetailsPage from "./pages/matches/MatchDetailsPage";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersPage from "./pages/admin/UsersPage";
import AdminTournamentsPage from "./pages/admin/AdminTournamentsPage";
import AdminGamesPage from "./pages/admin/AdminGamesPage";
import AdminTeamsPage from "./pages/admin/AdminTeamsPage";
import AdminMatchesPage from "./pages/admin/AdminMatchesPage";
import AdminHealthPage from "./pages/admin/AdminHealthPage";
import AdminAuditPage from "./pages/admin/AdminAuditPage";

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* User routes */}
      <Route path="/dashboard" element={<ProtectedRoute requiredRole="user"><UserDashboard /></ProtectedRoute>} />
      <Route path="/tournaments" element={<ProtectedRoute requiredRole="user"><UserTournamentsPage /></ProtectedRoute>} />
      <Route path="/watchlist" element={<ProtectedRoute requiredRole="user"><UserWatchlistPage /></ProtectedRoute>} />
      <Route path="/games" element={<ProtectedRoute requiredRole="user"><UserGamesPage /></ProtectedRoute>} />  
      <Route path="/teams" element={<ProtectedRoute requiredRole="user"><UserTeamsPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute requiredRole="user"><UserProfilePage /></ProtectedRoute>} />
      <Route path="/matches/:id" element={<ProtectedRoute requiredRole={["user", "admin"]}><MatchDetailsPage /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin"             element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/tournaments" element={<ProtectedRoute requiredRole="admin"><AdminTournamentsPage /></ProtectedRoute>} />
      <Route path="/admin/games"       element={<ProtectedRoute requiredRole="admin"><AdminGamesPage /></ProtectedRoute>} />
      <Route path="/admin/teams"       element={<ProtectedRoute requiredRole="admin"><AdminTeamsPage /></ProtectedRoute>} />
      <Route path="/admin/matches"     element={<ProtectedRoute requiredRole="admin"><AdminMatchesPage /></ProtectedRoute>} />
      <Route path="/admin/users"       element={<ProtectedRoute requiredRole="admin"><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/health"      element={<ProtectedRoute requiredRole="admin"><AdminHealthPage /></ProtectedRoute>} />
      <Route path="/admin/audit"       element={<ProtectedRoute requiredRole="admin"><AdminAuditPage /></ProtectedRoute>} />

      <Route path="/"            element={user?.role === "admin" ? <Navigate to="/admin" replace /> : <LandingPage />} />
      <Route path="/all-tournaments" element={user?.role === "admin" ? <Navigate to="/admin/tournaments" replace /> : <TournamentsPage />} />
      <Route path="/all-games"       element={user?.role === "admin" ? <Navigate to="/admin/games" replace /> : <GamesPage />} />
      <Route path="/all-teams"       element={user?.role === "admin" ? <Navigate to="/admin/teams" replace /> : <TeamsPage />} />
      
      {/* Public dynamic routes */}
      <Route path="/team/:id" element={<TeamPublicPage />} />

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*"    element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
