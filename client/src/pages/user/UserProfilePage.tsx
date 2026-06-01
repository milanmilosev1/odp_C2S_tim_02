import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { TopNav } from "../../components/layout/TopNav";
import { ErrorBox, Spinner, SuccessBox } from "../../components/ui/UI";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { UserDto } from "../../models/user/UserTypes";

const emptyProfile: UserDto = {
  id: 0,
  gamerTag: "",
  fullName: "",
  email: "",
  role: "",
  profilePhoto: "",
  isActive: 0
};

export default function UserProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<UserDto>(emptyProfile);
  const [gamerTag, setGamerTag] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [selectedPhotoName, setSelectedPhotoName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initials = useMemo(() => {
    const source = gamerTag.trim() || profile.gamerTag || "P";
    return source.slice(0, 1).toUpperCase();
  }, [gamerTag, profile.gamerTag]);

  useEffect(() => {
    if (!user?.id) {
      navigate("/login");
      return;
    }

    setIsLoading(true);
    usersApi.getById(user.id)
      .then((res) => {
        if (res.success && res.data) {
          setProfile(res.data);
          setGamerTag(res.data.gamerTag);
          setProfilePhoto(res.data.profilePhoto);
          setSelectedPhotoName("");
          setError("");
          return;
        }

        setError(res.message || "Failed to load profile.");
      })
      .catch(() => setError("Connection error."))
      .finally(() => setIsLoading(false));
  }, [navigate, user?.id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user?.id) {
      setError("You need to log in again.");
      return;
    }

    const trimmedGamerTag = gamerTag.trim();

    if (trimmedGamerTag.length < 3) {
      setError("GamerTag must be at least 3 characters.");
      setSuccess("");
      return;
    }

    setIsSaving(true);
    setError("");
    setSuccess("");

    const res = await usersApi.update(user.id, {
      gamerTag: trimmedGamerTag,
      profilePhoto: profilePhoto.trim()
    });

    if (!res.success) {
      setError(res.message || "Failed to update profile.");
      setIsSaving(false);
      return;
    }

    const refreshed = await usersApi.getById(user.id);

    if (refreshed.success && refreshed.data) {
      setProfile(refreshed.data);
      setGamerTag(refreshed.data.gamerTag);
      setProfilePhoto(refreshed.data.profilePhoto);
    }

    window.dispatchEvent(new Event("profile-updated"));
    setSuccess("Profile updated successfully.");
    setIsSaving(false);
  };

  const handleProfilePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      setSuccess("");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        setError("Failed to read selected image.");
        setSuccess("");
        return;
      }

      setProfilePhoto(result);
      setSelectedPhotoName(file.name);
      setError("");
      setSuccess("");
    };

    reader.onerror = () => {
      setError("Failed to read selected image.");
      setSuccess("");
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] font-['Space_Grotesk','Segoe_UI',sans-serif]">
      <TopNav />

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#f2f0e4]/30 uppercase">
            Player Profile
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#f2f0e4]">
            Account settings
          </h1>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Spinner size={28} />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8">
            <section className="lg:col-span-5 bg-white/2 border border-white/5 rounded-[2rem] p-8 backdrop-blur-md">
              <div className="flex flex-col items-center text-center">
                <div className="w-36 h-36 rounded-full overflow-hidden border border-white/10 bg-[#111722] flex items-center justify-center shadow-2xl">
                  {profilePhoto.trim() ? (
                    <img
                      src={profilePhoto.trim()}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-5xl font-black text-blue-300">{initials}</span>
                  )}
                </div>

                <h2 className="mt-6 text-2xl font-bold text-white">{gamerTag || profile.gamerTag}</h2>
                <p className="mt-1 text-sm text-white/35">{profile.email}</p>
                <span className="mt-5 inline-flex items-center px-3 py-1 rounded-lg border border-blue-400/20 bg-blue-400/10 text-blue-300 text-xs font-bold uppercase tracking-widest">
                  {profile.role}
                </span>
              </div>
            </section>

            <section className="lg:col-span-7 bg-white/2 border border-white/5 rounded-[2rem] p-8 backdrop-blur-md space-y-6">
              <div>
                <h2 className="text-lg font-bold uppercase tracking-widest text-white">Profile details</h2>
                <p className="mt-2 text-sm text-white/35">Update how other players see you across PulseGrid.</p>
              </div>

              {error && <ErrorBox message={error} />}
              {success && <SuccessBox message={success} />}

              <label className="block space-y-2">
                <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-white/35">GamerTag</span>
                <input
                  value={gamerTag}
                  onChange={(event) => setGamerTag(event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-[#0d1117] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-blue-400/60"
                  placeholder="Your gamer tag"
                />
              </label>

              <div className="space-y-3">
                <span className="block text-[11px] font-bold tracking-[0.18em] uppercase text-white/35">Profile picture</span>
                <input
                  id="profile-photo-picker"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePhotoChange}
                  className="sr-only"
                />
                <label
                  htmlFor="profile-photo-picker"
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0d1117] px-4 py-3 text-sm text-white/70 transition-colors hover:border-blue-400/50 hover:text-white"
                >
                  <span className="truncate">{selectedPhotoName || "Choose an image from your computer"}</span>
                  <span className="shrink-0 rounded-full bg-white/10 px-4 py-2 text-[10px] font-extrabold tracking-[0.12em] text-white">
                    BROWSE
                  </span>
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center rounded-full bg-[#f2f0e4] px-8 py-3 text-[11px] font-extrabold tracking-[0.1em] text-[#080b0f] transition-colors hover:bg-white disabled:opacity-50"
                >
                  {isSaving ? "SAVING..." : "SAVE CHANGES"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex items-center justify-center rounded-full border border-white/10 px-8 py-3 text-[11px] font-extrabold tracking-[0.1em] text-white/55 transition-colors hover:border-white/25 hover:text-white"
                >
                  BACK TO DASHBOARD
                </button>
              </div>
            </section>
          </form>
        )}
      </main>
    </div>
  );
}
