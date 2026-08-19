import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import {
  Award,
  Crown,
  Flame,
  Globe,
  Mail,
  Medal,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { db } from '../lib/firebase.js';
import { UserProfile } from '../types.js';

export const LeaderboardView: React.FC = () => {
  const { userProfile, updateProfileData } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [rankingMetric, setRankingMetric] = useState<'coins' | 'streak' | 'emails' | 'level'>('coins');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'users'), limit(50));
        const snap = await getDocs(q);
        const list: UserProfile[] = [];
        snap.forEach((doc) => {
          const data = doc.data() as UserProfile;
          if (data.isLeaderboardPublic !== false) {
            list.push(data);
          }
        });
        setUsers(list);
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const sortedUsers = [...users].sort((a, b) => {
    if (rankingMetric === 'coins') return (b.coins || 0) - (a.coins || 0);
    if (rankingMetric === 'streak') return (b.dailyStreak || 0) - (a.dailyStreak || 0);
    if (rankingMetric === 'emails') return (b.emailsCreatedCount || 0) - (a.emailsCreatedCount || 0);
    if (rankingMetric === 'level') return (b.level || 1) - (a.level || 1);
    return 0;
  });

  const top1 = sortedUsers[0];
  const top2 = sortedUsers[1];
  const top3 = sortedUsers[2];

  const toggleVisibility = async () => {
    if (!userProfile) return;
    await updateProfileData({ isLeaderboardPublic: !userProfile.isLeaderboardPublic });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>Community Leaderboard</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time global rankings of verified anonymous TempMail users.
          </p>
        </div>

        {/* Privacy toggle */}
        {userProfile && (
          <button
            onClick={toggleVisibility}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              userProfile.isLeaderboardPublic
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{userProfile.isLeaderboardPublic ? 'Public on Leaderboard' : 'Hidden / Private Mode'}</span>
          </button>
        )}
      </div>

      {/* Ranking metric pills */}
      <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setRankingMetric('coins')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
            rankingMetric === 'coins' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>🪙 Top Coins</span>
        </button>
        <button
          onClick={() => setRankingMetric('streak')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
            rankingMetric === 'streak' ? 'bg-orange-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Longest Streak</span>
        </button>
        <button
          onClick={() => setRankingMetric('emails')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
            rankingMetric === 'emails' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Most Emails</span>
        </button>
        <button
          onClick={() => setRankingMetric('level')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
            rankingMetric === 'level' ? 'bg-purple-500 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Highest Level</span>
        </button>
      </div>

      {/* Top 3 Podium (If enough users) */}
      {sortedUsers.length >= 1 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {/* 2nd Place */}
          {top2 && (
            <div className="order-2 md:order-1 p-5 rounded-2xl bg-slate-900/80 border border-slate-700/80 flex flex-col items-center text-center relative overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-700 text-slate-200 font-extrabold text-sm flex items-center justify-center mb-2">
                2
              </div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-slate-500 flex items-center justify-center font-black text-lg text-white shadow-lg mb-2">
                {top2.displayName?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="text-sm font-bold text-white truncate max-w-[180px]">{top2.displayName || top2.username}</div>
              <div className="text-xs text-slate-400 font-mono mt-1">
                {rankingMetric === 'coins' && `${top2.coins || 0} 🪙`}
                {rankingMetric === 'streak' && `🔥 ${top2.dailyStreak || 0} Days`}
                {rankingMetric === 'emails' && `${top2.emailsCreatedCount || 0} Mails`}
                {rankingMetric === 'level' && `Level ${top2.level || 1}`}
              </div>
            </div>
          )}

          {/* 1st Place (Crown) */}
          {top1 && (
            <div className="order-1 md:order-2 p-6 rounded-2xl bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-900 border-2 border-amber-400/80 shadow-2xl shadow-amber-500/10 flex flex-col items-center text-center relative overflow-hidden md:-translate-y-2">
              <div className="absolute top-2 right-2 text-amber-400 text-xl">
                👑
              </div>
              <div className="w-9 h-9 rounded-full bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center mb-2 shadow-md">
                1
              </div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 border-2 border-amber-300 flex items-center justify-center font-black text-xl text-slate-950 shadow-xl shadow-amber-500/20 mb-2">
                {top1.displayName?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="text-base font-extrabold text-white truncate max-w-[200px]">{top1.displayName || top1.username}</div>
              <div className="text-sm font-black text-amber-300 font-mono mt-1">
                {rankingMetric === 'coins' && `${top1.coins || 0} 🪙 Coins`}
                {rankingMetric === 'streak' && `🔥 ${top1.dailyStreak || 0} Days Streak`}
                {rankingMetric === 'emails' && `${top1.emailsCreatedCount || 0} Disposable Mails`}
                {rankingMetric === 'level' && `Level ${top1.level || 1}`}
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {top3 && (
            <div className="order-3 md:order-3 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col items-center text-center relative overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-amber-900/60 text-amber-300 font-extrabold text-sm flex items-center justify-center mb-2">
                3
              </div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-900/50 to-slate-800 border-2 border-amber-700/60 flex items-center justify-center font-black text-lg text-white shadow-lg mb-2">
                {top3.displayName?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="text-sm font-bold text-white truncate max-w-[180px]">{top3.displayName || top3.username}</div>
              <div className="text-xs text-slate-400 font-mono mt-1">
                {rankingMetric === 'coins' && `${top3.coins || 0} 🪙`}
                {rankingMetric === 'streak' && `🔥 ${top3.dailyStreak || 0} Days`}
                {rankingMetric === 'emails' && `${top3.emailsCreatedCount || 0} Mails`}
                {rankingMetric === 'level' && `Level ${top3.level || 1}`}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading live rankings...</div>
        ) : sortedUsers.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">No public leaderboard entries yet.</div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {sortedUsers.map((user, idx) => (
              <div
                key={user.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-7 text-center font-bold text-xs font-mono text-slate-400">
                    #{idx + 1}
                  </div>

                  <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-cyan-400 shrink-0">
                    {user.displayName?.charAt(0).toUpperCase() || 'U'}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-white truncate">
                        {user.displayName || user.username}
                      </span>
                      {user.activeBadge && (
                        <span className="text-xs">
                          {user.activeBadge === 'badge_cyan_shield' && '🛡️'}
                          {user.activeBadge === 'badge_gold_crown' && '👑'}
                          {user.activeBadge === 'badge_neon_zap' && '⚡'}
                          {user.activeBadge === 'badge_stealth_ninja' && '🥷'}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Level {user.level || 1} • {user.dailyStreak || 0}d streak
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-xs sm:text-sm font-extrabold text-amber-300">
                    {rankingMetric === 'coins' && `${user.coins || 0} 🪙`}
                    {rankingMetric === 'streak' && `🔥 ${user.dailyStreak || 0}d`}
                    {rankingMetric === 'emails' && `${user.emailsCreatedCount || 0} mails`}
                    {rankingMetric === 'level' && `Level ${user.level || 1}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
