import {
  Award,
  Check,
  Clock,
  Coins,
  Flame,
  Gift,
  Info,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { DAILY_REWARDS_TABLE } from '../lib/constants.js';

export const RewardsView: React.FC = () => {
  const { userProfile, claimDailyReward } = useAuth();
  const [loading, setLoading] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const isClaimedToday = userProfile?.lastClaimDate === todayStr;
  const currentStreak = userProfile?.dailyStreak || 0;
  const currentStreakDay = ((currentStreak % 7) || 7);
  const nextRewardIndex = isClaimedToday ? currentStreak % 7 : (currentStreak) % 7;
  const nextReward = DAILY_REWARDS_TABLE[nextRewardIndex] || DAILY_REWARDS_TABLE[0];

  const handleClaim = async () => {
    setLoading(true);
    setResultMsg(null);
    try {
      const res = await claimDailyReward();
      setResultMsg(res.message);
    } catch (err: any) {
      setResultMsg(err?.message || 'Failed to claim reward');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Gift className="w-5 h-5 text-emerald-400" />
          <span>Daily Rewards & Streak Matrix</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Log in every 24 hours to progress through the 7-day reward ladder and earn bonus Samaksh Coins & XP.
        </p>
      </div>

      {/* Main Streak Hero Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold border border-orange-500/30 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400 animate-bounce" />
                <span>{currentStreak} Day Continuous Streak</span>
              </span>
              {isClaimedToday ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Claimed for Today</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30 animate-pulse">
                  🎁 Ready to Claim!
                </span>
              )}
            </div>

            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isClaimedToday
                ? 'Streak Preserved!'
                : `Claim Day ${nextReward.day} Bonus`}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-md">
              {isClaimedToday
                ? 'Great job keeping your privacy streak alive. Return tomorrow for your next tier bonus.'
                : `Claim your daily bonus of +${nextReward.coins} 🪙 Samaksh Coins and +${nextReward.xp} XP.`}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <button
              onClick={handleClaim}
              disabled={loading || isClaimedToday}
              className={`px-8 py-3.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-xl ${
                !isClaimedToday
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 shadow-emerald-500/25 scale-105'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <Gift className="w-5 h-5" />
              <span>
                {loading ? 'Claiming...' : isClaimedToday ? 'Claimed Today ✓' : `Claim +${nextReward.coins} 🪙 Now`}
              </span>
            </button>
            <div className="text-[11px] text-slate-400">
              Resets daily at 00:00 UTC
            </div>
          </div>
        </div>

        {resultMsg && (
          <div className="mt-4 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs text-center font-medium">
            {resultMsg}
          </div>
        )}
      </div>

      {/* 7-Day Roadmap Grid */}
      <div>
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
          7-Day Progression Matrix
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-7 gap-3">
          {DAILY_REWARDS_TABLE.map((item, idx) => {
            const isCompleted = isClaimedToday
              ? (idx + 1) <= currentStreakDay
              : (idx + 1) < currentStreakDay;
            const isCurrent = isClaimedToday
              ? (idx + 1) === currentStreakDay
              : (idx + 1) === currentStreakDay;

            return (
              <div
                key={item.day}
                className={`p-4 rounded-2xl border transition-all flex flex-col items-center justify-between text-center relative overflow-hidden ${
                  isCurrent && !isClaimedToday
                    ? 'bg-gradient-to-b from-emerald-950/80 to-slate-900 border-emerald-400 shadow-lg shadow-emerald-500/15 ring-2 ring-emerald-500/30'
                    : isCompleted
                    ? 'bg-slate-900/90 border-emerald-500/30 text-slate-300'
                    : 'bg-slate-900/50 border-slate-800 text-slate-500'
                }`}
              >
                {item.day === 7 && (
                  <div className="absolute top-0 right-0 left-0 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-[8px] py-0.5 uppercase tracking-wider">
                    Grand Prize
                  </div>
                )}

                <div className="mt-2 text-xs font-extrabold uppercase">
                  Day {item.day}
                </div>

                <div className="my-3 text-3xl">
                  {item.day === 7 ? '👑' : item.day >= 5 ? '💎' : '🪙'}
                </div>

                <div className="space-y-0.5">
                  <div className="font-mono text-sm font-extrabold text-amber-300">
                    +{item.coins} 🪙
                  </div>
                  <div className="text-[10px] text-cyan-400 font-semibold">
                    +{item.xp} XP
                  </div>
                </div>

                <div className="mt-3 w-full pt-2 border-t border-slate-800/80">
                  {isCompleted ? (
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center justify-center gap-0.5">
                      <Check className="w-3 h-3" /> Done
                    </span>
                  ) : isCurrent && !isClaimedToday ? (
                    <span className="text-[10px] text-cyan-300 font-extrabold uppercase animate-pulse">
                      Ready
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-500">
                      Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Loyalty Rules & Multiplier Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3.5">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-white">7+ Day Streak Multiplier</h4>
            <p className="text-[11px] text-slate-400 mt-1">
              Completing Day 7 loops back to Day 1 with an active +15% XP booster for as long as your streak remains unbroken.
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3.5">
          <Shield className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-white">Fair & Zero-Spam Policy</h4>
            <p className="text-[11px] text-slate-400 mt-1">
              All rewards are tied to your authenticated profile. No bots, rate abuse, or artificial multiple accounts are permitted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
