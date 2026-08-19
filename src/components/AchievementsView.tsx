import {
  Award,
  Check,
  Flame,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { ACHIEVEMENTS_LIST } from '../lib/constants.js';

export const AchievementsView: React.FC = () => {
  const { userProfile } = useAuth();
  const [activeCategory, setActiveCategory] = useState<'all' | 'emails' | 'otp' | 'streak' | 'economy'>('all');

  const filtered = ACHIEVEMENTS_LIST.filter((item) => {
    if (activeCategory === 'all') return true;
    return item.category === activeCategory;
  });

  const getProgress = (achId: string, required: number) => {
    if (!userProfile) return { current: 0, pct: 0, isComplete: false };
    let current = 0;
    if (achId === 'first_email' || achId === 'emails_10' || achId === 'emails_50' || achId === 'emails_100') {
      current = userProfile.emailsCreatedCount || 0;
    } else if (achId === 'first_message') {
      current = userProfile.messagesReceivedCount || 0;
    } else if (achId === 'otp_hunter') {
      current = userProfile.otpsReceivedCount || 0;
    } else if (achId === 'streak_3' || achId === 'streak_7' || achId === 'streak_30') {
      current = userProfile.dailyStreak || 0;
    } else if (achId === 'economy_starter') {
      current = userProfile.lifetimeCoins || 0;
    } else if (achId === 'shop_supporter') {
      current = (userProfile.unlockedItems || []).length;
    } else if (achId === 'level_10') {
      current = userProfile.level || 1;
    }

    const pct = Math.min(100, Math.round((current / required) * 100));
    return { current, pct, isComplete: current >= required };
  };

  const completedCount = ACHIEVEMENTS_LIST.filter((a) => getProgress(a.id, a.requiredCount).isComplete).length;
  const overallPct = Math.round((completedCount / ACHIEVEMENTS_LIST.length) * 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>Badges & Achievements</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Complete milestones across emails, OTPs, streaks, and shop engagement to earn coin rewards.
          </p>
        </div>

        {/* Completion summary */}
        <div className="p-3 px-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Progress</div>
            <div className="text-sm font-extrabold text-white">
              {completedCount} / {ACHIEVEMENTS_LIST.length} Unlocked ({overallPct}%)
            </div>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-cyan-500/40 flex items-center justify-center font-bold text-xs text-cyan-300 font-mono">
            {overallPct}%
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeCategory === 'all' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All ({ACHIEVEMENTS_LIST.length})
        </button>
        <button
          onClick={() => setActiveCategory('emails')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeCategory === 'emails' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Disposable Emails
        </button>
        <button
          onClick={() => setActiveCategory('otp')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeCategory === 'otp' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          OTP Verification
        </button>
        <button
          onClick={() => setActiveCategory('streak')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeCategory === 'streak' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Streaks & Loyalty
        </button>
        <button
          onClick={() => setActiveCategory('economy')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeCategory === 'economy' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Economy & Shop
        </button>
      </div>

      {/* Grid of Achievements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((ach) => {
          const { current, pct, isComplete } = getProgress(ach.id, ach.requiredCount);

          return (
            <div
              key={ach.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between relative overflow-hidden ${
                isComplete
                  ? 'bg-slate-900/90 border-emerald-500/40 shadow-md shadow-emerald-500/5'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">{ach.icon}</span>
                  {isComplete ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>UNLOCKED</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>LOCKED</span>
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white mb-1">{ach.name}</h3>
                <p className="text-xs text-slate-400 min-h-[36px]">{ach.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                {/* Progress bar */}
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Progress</span>
                  <span className="text-white font-bold">
                    {current} / {ach.requiredCount} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isComplete
                        ? 'bg-emerald-400'
                        : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Reward pill */}
                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Reward:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 font-bold font-mono">+{ach.rewardCoins} 🪙</span>
                    <span className="text-cyan-400 font-semibold font-mono">+{ach.rewardXp} XP</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
