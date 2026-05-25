<<<<<<< HEAD
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
=======
import { useNavigate } from "react-router-dom";
>>>>>>> da3d2ec921778cd793f2240e191fcd228e912916
import { useAuth } from "../../hooks/auth/useAuthHook";
import { usersApi } from "../../api_services/users/UsersAPIService";
import pulsegridLogo from "../../assets/pulisegrid_logo_only.png";
import type { UserProfile } from "../../types/landing/types"; 

export function TopNav() {
  const { user: authUser, logout } = useAuth();
  const navigate = useNavigate();
<<<<<<< HEAD
  const location = useLocation();
  
  // Lokalni state koji direktno čuva podatke iz baze
  const [userData, setUserData] = useState<UserProfile | null>(null);

  const navFontStyle = { fontFamily: '"Space Grotesk", "Segoe UI", sans-serif' };

useEffect(() => {
  const fetchFreshData = async () => {
    if (!authUser?.id) return;

    const res = await usersApi.getById(authUser.id);

    if (res.success && res.data) {
      setUserData(res.data as UserProfile);
    }
  };

  fetchFreshData();
}, [authUser?.id, location.pathname]);

=======

  const navFontStyle = { fontFamily: '"Space Grotesk", "Segoe UI", sans-serif' };

>>>>>>> da3d2ec921778cd793f2240e191fcd228e912916
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-[100] w-full border-b border-white/5 bg-[#080b0f] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
        
<<<<<<< HEAD
        {/* LOGO */}
        <div 
          className="w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <img src={pulsegridLogo} alt="PG" className="w-full h-full object-contain bg-transparent" />
        </div>

        {/* NAVIGACIJA */}
=======
        {/* LEVA STRANA: Logo i Pulsegrid */}
       <div 
          className="w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
            <img
              src={pulsegridLogo}
              alt="PG"
              className="w-full h-full object-contain bg-transparent"
            />
          </div>

        {/* SREDINA: Navigacija */}
>>>>>>> da3d2ec921778cd793f2240e191fcd228e912916
        <div className="hidden lg:flex items-center gap-16">
          {[
            { to: "/tournaments", label: "TOURNAMENTS" },
            { to: "/games", label: "GAMES" },
            { to: "/teams", label: "TEAMS" }
          ].map((link) => (
            <button
              key={link.to}
              onClick={() => navigate(link.to)}
              style={navFontStyle}
              className="text-[13px] font-bold tracking-[0.25em] text-[#f2f0e4] opacity-40 hover:opacity-100 transition-all duration-300 bg-transparent border-none cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* DESNA STRANA: Profil sa baziranim podacima */}
        <div className="flex items-center gap-6">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate("/profile")}
          >
            {/* Profilna slika / Inicijal */}
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10 group-hover:border-white/30 transition-colors duration-200 bg-zinc-800 flex items-center justify-center">
             {userData?.profilePhoto ? (
  <img
    src={userData.profilePhoto}
    alt="Profile"
    className="w-full h-full object-cover"
  />
) : (
  <span
    style={navFontStyle}
    className="text-[12px] font-bold text-[#f2f0e4] uppercase"
  >
    {userData?.gamerTag?.[0] || "P"}
  </span>
)}
            </div>

<<<<<<< HEAD
            {/* GamerTag */}
            <div className="hidden sm:block">
              <span 
                style={navFontStyle}
                className="text-[14px] font-normal text-[#f2f0e4]/60 lowercase group-hover:text-[#f2f0e4] transition-colors duration-200"
              >
               {userData ? userData.gamerTag.toLowerCase() : ""}
              </span>
            </div>
=======
          <div className="flex items-center gap-3">
            <button
              onClick={handleLogout}
              style={navFontStyle}
              className="px-8 py-2.5 rounded-full bg-[#f2f0e4] text-[#080b0f] text-[11px] font-extrabold hover:bg-white transition-all tracking-[0.1em] shadow-xl border-none outline-none cursor-pointer"
            >
              LOGOUT
            </button>
>>>>>>> da3d2ec921778cd793f2240e191fcd228e912916
          </div>

          <button
            onClick={handleLogout}
            style={navFontStyle}
            className="px-8 py-2.5 rounded-full bg-[#f2f0e4] text-[#080b0f] text-[11px] font-extrabold hover:bg-white transition-all tracking-[0.1em] shadow-xl border-none outline-none cursor-pointer"
          >
            LOGOUT
          </button>
        </div>
      </div>
    </nav>
  );
}

export default TopNav;