import {
  Award,
  Calendar,
  Check,
  Coins,
  Edit2,
  Flame,
  KeyRound,
  Mail,
  Save,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { calculateLevel, SHOP_ITEMS_LIST } from '../lib/constants.js';

export const ProfileView: React.FC = () => {
  const { userProfile, updateProfileData } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [bio, setBio] = useState(userProfile?.bio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const levelInfo = calculateLevel(userProfile?.xp || 0);

  const unlockedBadges = SHOP_ITEMS_LIST.filter(
    (item) => item.category === 'badge' && userProfile?.unlockedItems?.includes(item.id)
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfileData({
        displayName: displayName.trim() || userProfile?.username,
        bio: bio.trim(),
      });
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectBadge = async (badgeId: string) => {
    await updateProfileData({ activeBadge: badgeId });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <User className="w-5 h-5 text-cyan-400" />
          <span>User Profile & Identity</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Customize your anonymous public moniker, view your progression ranks, and equip unlocked badges.
        </p>
      </div>

      {/* Main Profile Identity Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
          {/* Avatar & User Details */}
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 border-2 border-cyan-400/50 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-cyan-500/20 shrink-0">
              {userProfile?.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xl font-extrabold text-white">
                  {userProfile?.displayName || userProfile?.username}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">
                  Level {levelInfo.level} ({levelInfo.title})
                </span>
                {userProfile?.role === 'admin' && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30">
                    👑 ADMIN
                  </span>
                )}
              </div>

              <div className="text-xs text-slate-400 font-mono">
                @{userProfile?.username || 'user'} • {userProfile?.email}
              </div>

              <p className="text-xs text-slate-300 pt-1 max-w-md italic">
                "{userProfile?.bio || 'TempMail enthusiast & privacy advocate.'}"
              </p>

              <div className="text-[11px] text-slate-500 flex items-center gap-2 pt-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Member since {new Date(userProfile?.createdAt || Date.now()).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors self-start shrink-0"
          >
            <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isEditing ? 'Cancel Editing' : 'Edit Profile'}</span>
          </button>
        </div>

        {/* Edit Form */}
        {isEditing && (
          <form onSubmit={handleSave} className="mt-6 pt-6 border-t border-slate-800 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Samaksh Anon"
                  className="w-full px-3.5 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Custom Bio
                </label>
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell others your privacy mantra..."
                  className="w-full px-3.5 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        )}

        {saveSuccess && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Profile successfully updated!</span>
          </div>
        )}
      </div>

      {/* Stats Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Coins in Wallet</div>
          <div className="text-xl font-extrabold text-amber-300 font-mono mt-1">
            {userProfile?.coins || 0} 🪙
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Daily Streak</div>
          <div className="text-xl font-extrabold text-orange-400 font-mono mt-1">
            🔥 {userProfile?.dailyStreak || 0} Days
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Mails Created</div>
          <div className="text-xl font-extrabold text-cyan-400 font-mono mt-1">
            {userProfile?.emailsCreatedCount || 0}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">OTPs Extracted</div>
          <div className="text-xl font-extrabold text-purple-400 font-mono mt-1">
            {userProfile?.otpsReceivedCount || 0}
          </div>
        </div>
      </div>

      {/* Unlocked Badges Equip Section */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-cyan-400" />
          <span>Equip Profile Badges</span>
        </h3>

        {unlockedBadges.length === 0 ? (
          <div className="text-xs text-slate-500">
            No badges unlocked yet. Visit the Coin Shop to unlock exclusive badges!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {unlockedBadges.map((badge) => {
              const isEquipped = userProfile?.activeBadge === badge.id;
              return (
                <div
                  key={badge.id}
                  onClick={() => handleSelectBadge(badge.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isEquipped
                      ? 'bg-cyan-500/10 border-cyan-500/50 shadow-md shadow-cyan-500/10'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{badge.icon}</span>
                    <div>
                      <div className="text-xs font-bold text-white">{badge.name}</div>
                      <div className="text-[10px] text-slate-400">{badge.previewValue}</div>
                    </div>
                  </div>

                  {isEquipped && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500 text-slate-950 text-[9px] font-extrabold">
                      EQUIPPED
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
