"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  XMarkIcon,
  ArrowTopRightOnSquareIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  UserIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import Cropper from "react-easy-crop";
import getCroppedImg from "@/lib/cropImage";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  open: boolean;
  onClose: () => void;
  user: {
    userId?: string;
    name: string;
    username?: string | null;
    email?: string;
    avatar?: string;
    lineupsCount?: number;
    postsCount?: number;
    streak?: number;
  };
}

interface UserStats {
  userId: string;
  email: string;
  name: string;
  avatar: string | null;
  createdAt: string;
  lineupsCount: number;
  postsCount: number;
  streak: number;
  gameStats: {
    [key: string]: {
      currentStreak: number;
      maxStreak: number;
      totalPlayed: number;
      totalWins: number;
      winRate: number;
    };
  };
}

export default function ProfileDrawer({ open, onClose, user }: Props) {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"profile" | "stats" | "settings">("profile");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Preferences persisted in localStorage
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [publicProfile, setPublicProfile] = useState(true);

  // Cropper states
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropper, setShowCropper] = useState(false);

  const [stats, setStats] = useState<UserStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    setAvatar(user?.avatar || "");
    setName(user?.name || "");
    setUploadSuccess(false);
  }, [user]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("user_preferences");
        if (raw) {
          const prefs = JSON.parse(raw);
          setEmailNotifications(Boolean(prefs.emailNotifications));
          setPublicProfile(prefs.publicProfile !== false);
        }
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    if (open) {
      setFeedback(null);
      fetchUserStats();
    }
  }, [open]);

  const showMessage = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const updatePreference = (key: "emailNotifications" | "publicProfile", value: boolean) => {
    const next = {
      emailNotifications: key === "emailNotifications" ? value : emailNotifications,
      publicProfile: key === "publicProfile" ? value : publicProfile,
    };
    setEmailNotifications(next.emailNotifications);
    setPublicProfile(next.publicProfile);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("user_preferences", JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const fetchUserStats = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch("/api/user/stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      const data = await res.json();
      setStats(data.data);
    } catch {
      // handled silently
    } finally {
      setLoadingStats(false);
    }
  };

  const saveProfile = async () => {
    if (!name.trim()) {
      showMessage("error", "Display name cannot be empty.");
      return;
    }

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), avatar }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to save profile");
      }

      setUploadSuccess(false);
      setIsEditing(false);
      showMessage("success", t.dashboard.profile.saved_success);
      fetchUserStats();

      setTimeout(() => {
        window.location.reload();
      }, 900);
    } catch (error: any) {
      showMessage("error", error.message || "Failed to save profile.");
    }
  };

  const changePassword = async () => {
    if (!password || password.length < 6) {
      showMessage("error", "Password must be at least 6 characters.");
      return;
    }

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to change password");
      }

      setPassword("");
      showMessage("success", "Password updated successfully.");
    } catch (error: any) {
      showMessage("error", error.message || "Failed to change password.");
    }
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        showMessage("error", "File size must be less than 5MB.");
        return;
      }
      if (!file.type.startsWith("image/")) {
        showMessage("error", "Please select an image file.");
        return;
      }
      const reader = new FileReader();
      reader.addEventListener("load", () => setImageSrc(reader.result?.toString() || null));
      reader.readAsDataURL(file);
      setShowCropper(true);
    }
    e.target.value = "";
  };

  const onCropComplete = (_croppedArea: any, croppedAreaPixelsVal: any) => {
    setCroppedAreaPixels(croppedAreaPixelsVal);
  };

  const handleCropUpload = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    try {
      setUploading(true);
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels, 0);
      if (!croppedImage) throw new Error("Failed to crop image");

      const formData = new FormData();
      formData.append("file", croppedImage, "avatar.jpg");

      const res = await fetch("/api/auth/avatar", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Upload failed");
      }

      const data = await res.json();
      setAvatar(data.url);
      setUploadSuccess(true);
      setShowCropper(false);
      setImageSrc(null);
      showMessage("success", "Avatar uploaded. Click Save Changes to apply.");
    } catch (error: any) {
      showMessage("error", error.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const displayStats = {
    lineupsCount: stats?.lineupsCount ?? user.lineupsCount ?? 0,
    postsCount: stats?.postsCount ?? user.postsCount ?? 0,
    streak: stats?.streak ?? user.streak ?? 0,
  };

  return (
    <>
      {showCropper && imageSrc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/85 px-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-md shadow-md">
            <h3 className="text-lg font-bold mb-4 text-white">
              {t.dashboard.profile.crop_avatar}
            </h3>
            <div className="relative w-full h-72 bg-slate-950 mb-5 rounded-lg overflow-hidden border border-slate-800">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            <div className="mb-5 flex items-center gap-3">
              <span className="text-xs font-medium text-slate-400">Zoom</span>
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                aria-label="Zoom"
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowCropper(false);
                  setImageSrc(null);
                }}
                className="px-4 min-h-[42px] font-semibold text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
              >
                {t.dashboard.profile.cancel}
              </button>
              <button
                type="button"
                onClick={handleCropUpload}
                disabled={uploading}
                className="px-4 min-h-[42px] font-semibold text-xs text-white bg-emerald-600 hover:bg-emerald-500 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
              >
                {uploading ? t.dashboard.profile.saving : t.dashboard.profile.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        onClick={onClose}
        className={`fixed inset-0 bg-slate-950/70 transition-opacity z-40 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-slate-900 border-l border-slate-800 shadow-md transition-transform overflow-y-auto z-50 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-700 bg-slate-800 shrink-0">
              {avatar ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-emerald-600 text-white text-lg font-bold">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-base text-white truncate">{user.name}</div>
              <div className="text-xs text-slate-400 truncate">{user.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile drawer"
            className="w-9 h-9 rounded-md bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Public Profile Link */}
          <a
            href={`/u/${user.username || user.userId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[40px] px-3.5 py-2 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-emerald-400 flex items-center justify-between transition-colors"
          >
            <span>{t.dashboard.profile.public_profile}</span>
            <ArrowTopRightOnSquareIcon className="w-4 h-4" />
          </a>

          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`px-3.5 py-2.5 rounded-md text-xs font-medium flex items-center gap-2 border ${
                feedback.type === "success"
                  ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                  : "bg-rose-500/10 text-rose-300 border-rose-500/30"
              }`}
            >
              {feedback.type === "success" && <CheckIcon className="w-4 h-4 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-slate-950/70 rounded-lg p-3 text-center">
              <div className="font-bold text-lg text-white tabular-nums">
                {loadingStats ? "—" : displayStats.lineupsCount}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">{t.dashboard.profile.lineups}</div>
            </div>
            <div className="bg-slate-950/70 rounded-lg p-3 text-center">
              <div className="font-bold text-lg text-white tabular-nums">
                {loadingStats ? "—" : displayStats.postsCount}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">{t.dashboard.profile.posts}</div>
            </div>
            <div className="bg-slate-950/70 rounded-lg p-3 text-center">
              <div className="font-bold text-lg text-emerald-400 tabular-nums">
                {loadingStats ? "—" : displayStats.streak}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">{t.dashboard.profile.streak}</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`py-2 rounded-md font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "profile"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>{t.dashboard.profile.profile_tab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("stats")}
              className={`py-2 rounded-md font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "stats"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ChartBarIcon className="w-4 h-4" />
              <span>{t.dashboard.profile.stats_tab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`py-2 rounded-md font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "settings"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Cog6ToothIcon className="w-4 h-4" />
              <span>{t.dashboard.profile.settings_tab}</span>
            </button>
          </div>

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="bg-slate-950/70 rounded-lg p-5 space-y-4">
              {!isEditing ? (
                <>
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-sm text-white">{t.dashboard.profile.information}</h3>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                    >
                      {t.dashboard.profile.edit_profile}
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <span className="text-xs text-slate-400 block mb-0.5">
                        {t.dashboard.profile.display_name}
                      </span>
                      <p className="font-semibold text-white text-sm">{user.name}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block mb-0.5">
                        {t.dashboard.profile.username}
                      </span>
                      <p className="font-medium text-slate-300 text-sm">@{user.username || "n/a"}</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-sm text-white">{t.dashboard.profile.edit_mode}</h3>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                    >
                      {t.dashboard.profile.cancel}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-300 block">
                      {t.dashboard.profile.profile_picture}
                    </label>
                    <div className="flex items-center gap-3.5">
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0 relative">
                        {avatar ? (
                          <img src={avatar} alt="Avatar preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-xl text-slate-400">
                            {name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        {uploadSuccess && (
                          <div className="absolute inset-0 bg-emerald-600/85 flex items-center justify-center">
                            <CheckIcon className="w-6 h-6 text-white" />
                          </div>
                        )}
                      </div>

                      <label className="cursor-pointer">
                        <span
                          className={`inline-flex items-center justify-center px-3.5 min-h-[38px] rounded-md text-xs font-semibold transition-colors ${
                            uploading
                              ? "bg-slate-800 text-slate-400 cursor-not-allowed"
                              : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
                          }`}
                        >
                          {uploading ? t.dashboard.profile.uploading : t.dashboard.profile.choose_image}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={onFileChange}
                          disabled={uploading}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-300 mb-1.5 block">
                      {t.dashboard.profile.display_name}
                    </label>
                    <input
                      className="w-full input-dark"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={saveProfile}
                    className="w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-md font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {t.dashboard.profile.save_changes}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === "stats" && (
            <div className="space-y-4">
              <div className="bg-slate-950/70 rounded-lg p-5">
                <h3 className="font-semibold text-sm text-white mb-3.5">
                  {t.dashboard.profile.game_performance}
                </h3>
                {loadingStats ? (
                  <div className="space-y-2.5">
                    <div className="h-9 bg-slate-800 animate-pulse rounded" />
                    <div className="h-9 bg-slate-800 animate-pulse rounded" />
                  </div>
                ) : stats?.gameStats && Object.keys(stats.gameStats).length > 0 ? (
                  <div className="divide-y divide-slate-800">
                    {Object.entries(stats.gameStats).map(([gameType, gameStat]) => (
                      <div key={gameType} className="py-3 first:pt-0 last:pb-0">
                        <div className="text-xs font-semibold text-white mb-2">
                          {gameType.replace(/_/g, " ")}
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">{t.dashboard.profile.win_rate}</span>
                            <span className="font-semibold text-emerald-400 tabular-nums">{gameStat.winRate}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">{t.dashboard.profile.played}</span>
                            <span className="font-semibold text-white tabular-nums">{gameStat.totalPlayed}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">{t.dashboard.profile.wins}</span>
                            <span className="font-semibold text-white tabular-nums">{gameStat.totalWins}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">{t.dashboard.profile.streak}</span>
                            <span className="font-semibold text-white tabular-nums">{gameStat.currentStreak}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center py-4 text-slate-400 text-xs">
                    {t.dashboard.profile.no_game_statistics}
                  </p>
                )}
              </div>

              <div className="bg-slate-950/70 rounded-lg p-5">
                <h3 className="font-semibold text-sm text-white mb-3.5">
                  {t.dashboard.profile.achievements}
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: t.dashboard.profile.first_lineup, unlocked: displayStats.lineupsCount > 0 },
                    { label: t.dashboard.profile.five_day_streak, unlocked: displayStats.streak >= 5 },
                    { label: t.dashboard.profile.ten_posts, unlocked: displayStats.postsCount >= 10 },
                    { label: t.dashboard.profile.thirty_day_streak, unlocked: displayStats.streak >= 30 },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`rounded-md p-3 border text-center ${
                        item.unlocked
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                          : "bg-slate-900 border-slate-800 text-slate-500"
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-[11px] mt-1 opacity-80">
                        {item.unlocked ? "Unlocked" : "Locked"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className="space-y-4">
              <div className="bg-slate-950/70 rounded-lg p-5 space-y-3">
                <h3 className="font-semibold text-sm text-white">
                  {t.dashboard.profile.change_password}
                </h3>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full input-dark pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.dashboard.profile.new_password_placeholder}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={changePassword}
                  className="w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-md font-semibold text-xs transition-colors cursor-pointer"
                >
                  {t.dashboard.profile.update_password}
                </button>
              </div>

              <div className="bg-slate-950/70 rounded-lg p-5 space-y-3">
                <h3 className="font-semibold text-sm text-white">{t.dashboard.profile.preferences}</h3>
                <label className="flex items-center justify-between py-1 cursor-pointer">
                  <span className="text-slate-300 text-xs">{t.dashboard.profile.email_notifications}</span>
                  <span className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={(e) => updatePreference("emailNotifications", e.target.checked)}
                      className="sr-only peer"
                    />
                    <span className="w-10 h-5 bg-slate-700 rounded-full peer-checked:bg-emerald-600 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400" />
                    <span className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                  </span>
                </label>

                <label className="flex items-center justify-between py-1 cursor-pointer">
                  <span className="text-slate-300 text-xs">{t.dashboard.profile.public_profile}</span>
                  <span className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={publicProfile}
                      onChange={(e) => updatePreference("publicProfile", e.target.checked)}
                      className="sr-only peer"
                    />
                    <span className="w-10 h-5 bg-slate-700 rounded-full peer-checked:bg-emerald-600 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400" />
                    <span className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => logout()}
                className="w-full min-h-[42px] bg-rose-500/10 text-rose-400 hover:bg-rose-600 hover:text-white px-4 py-2.5 rounded-md font-semibold transition-colors border border-rose-500/25 text-xs cursor-pointer"
              >
                {t.dashboard.profile.logout}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
