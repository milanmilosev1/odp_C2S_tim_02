import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { TopNav } from "../../components/layout/TopNav";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { Spinner } from "../../components/ui/UI";
import type { UserDto } from "../../models/user/UserTypes";

export default function UserProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<UserDto | null>(null);
  const [passwords, setPasswords] = useState({ current: "", new: "" });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_SIZE = 400;
          let width = img.width;
          let height = img.height;
          if (width > height) { if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; } }
          else { if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; } }
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.7));
        };
      };
    });
  };

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return;
      const res = await usersApi.getById(user.id);
      if (res.success && res.data) setFormData(res.data);
    };
    loadProfile();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    
    const updatePayload: any = { 
      gamerTag: formData.gamerTag, 
      fullName: formData.fullName, 
      profilePhoto: formData.profilePhoto 
    };

    if (isChangingPassword) {
      if (!passwords.current || !passwords.new) { 
        setStatusMessage({ text: "Please fill in both password fields.", type: 'error' });
        return; 
      }
      updatePayload.currentPassword = passwords.current;
      updatePayload.password = passwords.new;
    }

    setSaveLoading(true);
    const res = await usersApi.update(formData.id, updatePayload);
    setSaveLoading(false);

    if (res.success) {
      // 1. Čitamo i odmah nasilno menjamo localStorage na frontu
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const userObj = JSON.parse(storedUser);
        userObj.gamerTag = formData.gamerTag;
        userObj.fullName = formData.fullName;
        userObj.profilePhoto = formData.profilePhoto;
        localStorage.setItem("user", JSON.stringify(userObj));
      }

      setStatusMessage({ text: "Profile updated! Redirecting...", type: 'success' });
      setPasswords({ current: "", new: "" });
      setIsChangingPassword(false);
      
      // 2. Koristimo replace sa potpunim reload-om aplikacije da se povuku novi podaci
      setTimeout(() => {
        window.location.replace("/dashboard");
      }, 1200);
    } else {
      setStatusMessage({ text: "Error: Please check your current password.", type: 'error' });
    }
  };

  const handleDeactivate = async () => {
    if (!formData || !confirm("Are you sure? This action is irreversible.")) return;
    const res = await usersApi.deactivate(formData.id);
    if (res.success) { 
      logout(); 
      navigate("/login"); 
    } else {
      setStatusMessage({ text: "Failed to deactivate account.", type: 'error' });
    }
  };

  if (!formData) return <div className="min-h-screen bg-[#080b0f] flex items-center justify-center"><Spinner size={32} /></div>;

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] relative overflow-hidden font-['Space_Grotesk']">
      <div className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
      <div className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />

      <div className="relative z-10">
        <TopNav />
        <div className="max-w-3xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold mb-12">Edit <span className="text-blue-400 italic">profile</span></h1>
          
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 md:p-12 backdrop-blur-md">
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="flex items-center gap-8 pb-8 border-b border-white/10">
                <div className="w-28 h-28 rounded-full overflow-hidden border border-white/20 bg-[#0d1117] flex items-center justify-center text-4xl">
                  {formData.profilePhoto ? <img src={formData.profilePhoto} className="w-full h-full object-cover" /> : formData.gamerTag?.[0]}
                </div>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="px-5 py-2.5 rounded-xl border border-white/10 bg-[#0d1117] hover:border-white/30 text-xs font-bold uppercase">Change Photo</button>
                <input type="file" ref={fileInputRef} className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const compressed = await compressImage(file);
                    setFormData({ ...formData, profilePhoto: compressed });
                  }
                }} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <input value={formData.gamerTag} onChange={e => setFormData({...formData, gamerTag: e.target.value})} className="w-full bg-[#0d1117]/50 border border-white/5 rounded-2xl px-5 py-4" placeholder="Gamer Tag" />
                <input value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full bg-[#0d1117]/50 border border-white/5 rounded-2xl px-5 py-4" placeholder="Full Name" />
                <input value={formData.email} disabled className="w-full bg-[#0d1117]/30 border border-white/5 rounded-2xl px-5 py-4 opacity-50 cursor-not-allowed" placeholder="Email" />
              </div>

              <label className="flex items-center gap-3 cursor-pointer text-sm text-white/60">
                <input type="checkbox" checked={isChangingPassword} onChange={(e) => setIsChangingPassword(e.target.checked)} className="accent-blue-500" />
                I want to change my password
              </label>

              {isChangingPassword && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input type="password" placeholder="Current Password" onChange={e => setPasswords({...passwords, current: e.target.value})} className="w-full bg-[#0d1117]/50 border border-white/5 rounded-2xl px-5 py-4" />
                  <input type="password" placeholder="New Password" onChange={e => setPasswords({...passwords, new: e.target.value})} className="w-full bg-[#0d1117]/50 border border-white/5 rounded-2xl px-5 py-4" />
                </div>
              )}

              {statusMessage && (
                <div className={`p-4 rounded-xl border text-center font-bold text-sm ${
                  statusMessage.type === 'success' 
                    ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                    : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}>
                  {statusMessage.text}
                </div>
              )}

              <div className="flex items-center gap-4">
                <button type="submit" disabled={saveLoading} className="px-10 py-4 rounded-full bg-[#f2f0e4] text-[#080b0f] font-black uppercase text-xs disabled:opacity-50">
                  {saveLoading ? "SAVING..." : "SAVE CHANGES"}
                </button>
                <button type="button" onClick={handleDeactivate} className="ml-auto px-10 py-4 rounded-full border border-red-500/20 text-red-500 font-bold uppercase text-xs hover:bg-red-500/10">
                  Deactivate Account
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}