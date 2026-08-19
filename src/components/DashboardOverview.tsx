import {
  ArrowRight,
  Check,
  Clock,
  Coins,
  Copy,
  Flame,
  Gift,
  Inbox,
  KeyRound,
  Mail,
  Plus,
  QrCode,
  RefreshCw,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { calculateLevel, DAILY_REWARDS_TABLE } from '../lib/constants.js';
import { DashboardTab, EmailSummary, MailboxInfo, TransactionRecord } from '../types.js';

interface DashboardOverviewProps {
  mailbox?: MailboxInfo | null;
  currentMailbox?: MailboxInfo | null;
  userMailboxes?: any[];
  messages: EmailSummary[];
  transactions: TransactionRecord[];
  isRefreshing?: boolean;
  countdownSeconds?: number;
  onSelectTab: (tab: DashboardTab) => void;
  onRefreshInbox?: () => void;
  onGenerateNew?: () => void;
  onSelectMailbox?: (mb: any) => void;
  onSelectMessage: (msg: EmailSummary) => void;
  onCopyOtp: (otp: string, e?: React.MouseEvent) => void;
  copiedOtp: string | null;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  mailbox: mbProp,
  currentMailbox,
  userMailboxes = [],
  messages,
  transactions,
  isRefreshing = false,
  countdownSeconds = 8,
  onSelectTab,
  onRefreshInbox,
  onGenerateNew,
  onSelectMailbox,
  onSelectMessage,
  onCopyOtp,
  copiedOtp,
}) => {
  const mailbox = currentMailbox || mbProp || null;
  const { userProfile, claimDailyReward } = useAuth();
  const [isCopied, setIsCopied] = useState(false);
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimMessage, setClaimMessage] = useState<string | null>(null);

  const levelInfo = calculateLevel(userProfile?.xp || 0);
  const unreadCount = messages.filter((m) => !m.seen).length;
  const otpCount = messages.filter((m) => m.detectedOtp).length;

  const todayStr = new Date().toISOString().split('T')[0];
  const isClaimableToday = userProfile && userProfile.lastClaimDate !== todayStr;
  const currentStreakDay = userProfile ? ((userProfile.dailyStreak % 7) || 7) : 1;
  const nextReward = DAILY_REWARDS_TABLE[(userProfile?.dailyStreak || 0) % 7] || DAILY_REWARDS_TABLE[0];

  const handleCopyEmail = () => {
    if (!mailbox?.address) return;
    navigator.clipboard.writeText(mailbox.address);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleClaim = async () => {
    setClaimLoading(true);
    setClaimMessage(null);
    try {
      const res = await claimDailyReward();
      setClaimMessage(res.message);
    } catch (err: any) {
      setClaimMessage(err?.message || 'Claim failed');
    } finally {
      setClaimLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner / Welcome Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-cyan-500/30 p-6 sm:p-8 shadow-2xl shadow-cyan-500/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span>Samaksh TempMail Platform Active</span>
              </span>
              {userProfile?.activeBadge && (
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-bold">
                  {userProfile.activeBadge === 'badge_cyan_shield' && '🛡️ Cyan Aegis'}
                  {userProfile.activeBadge === 'badge_gold_crown' && '👑 Golden Monarch'}
                  {userProfile.activeBadge === 'badge_neon_zap' && '⚡ Cyber Bolt'}
                  {userProfile.activeBadge === 'badge_stealth_ninja' && '🥷 Shadow Mask'}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                {userProfile?.displayName || userProfile?.username || 'Privacy Hero'}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Temporary Email. Smarter. Faster. Yours. Generate real disposable inboxes, extract verification OTPs instantly, and earn Samaksh Coins.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onSelectTab('create-email')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Email</span>
            </button>
            <button
              onClick={() => onSelectTab('inbox')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <Inbox className="w-4 h-4 text-cyan-400" />
              <span>Open Inbox</span>
            </button>
            <button
              onClick={() => onSelectTab('rewards')}
              className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Gift className="w-4 h-4 text-amber-400" />
              <span>Daily Rewards</span>
            </button>
          </div>
        </div>
      </div>

      {/* 8 Metric KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* 1. Active Mailbox */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Active Address
            </span>
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2 min-w-0">
            {mailbox ? (
              <div className="font-mono text-xs sm:text-sm font-bold text-white truncate" title={mailbox.address}>
                {mailbox.address}
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic">No mailbox active</div>
            )}
            <div className="flex items-center gap-1 text-[10px] text-emerald-400 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Receiving Real-Time</span>
            </div>
          </div>
          <button
            onClick={handleCopyEmail}
            disabled={!mailbox}
            className="w-full py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-[11px] font-semibold text-slate-200 flex items-center justify-center gap-1 transition-colors"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{isCopied ? 'Copied!' : 'Copy Email'}</span>
          </button>
        </div>

        {/* 2. Inbox Count & Unread */}
        <div
          onClick={() => onSelectTab('inbox')}
          className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between cursor-pointer hover:border-cyan-500/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Inbox Messages
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-2xl font-extrabold text-white">
              {messages.length}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              <span className="text-cyan-400 font-bold">{unreadCount}</span> unread • Auto-polling {countdownSeconds}s
            </div>
          </div>
          <div className="text-[11px] text-cyan-400 font-semibold flex items-center gap-1">
            <span>View Inbox</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* 3. Real-Time OTPs Detected */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              OTPs Extracted
            </span>
            <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-2xl font-extrabold text-white">
              {otpCount}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              4, 6 & alphanumeric code parser
            </div>
          </div>
          <div className="text-[10px] text-purple-300 font-medium flex items-center gap-1">
            <Zap className="w-3 h-3 text-purple-400" />
            <span>1-Click Copy Ready</span>
          </div>
        </div>

        {/* 4. Samaksh Coins */}
        <div
          onClick={() => onSelectTab('economy')}
          className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between cursor-pointer hover:border-amber-500/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Samaksh Coins
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              🪙
            </div>
          </div>
          <div className="my-2">
            <div className="text-2xl font-extrabold text-amber-300">
              {userProfile?.coins || 0}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Lifetime earned: {userProfile?.lifetimeCoins || 0} 🪙
            </div>
          </div>
          <div className="text-[11px] text-amber-400 font-semibold flex items-center gap-1">
            <span>Wallet & Shop</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* Second Row: Streak & Level + Quick Daily Claim */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Daily Streak & Fast Claim Card */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Daily Login Streak</div>
                <div className="text-[10px] text-slate-400">Day {currentStreakDay} of 7</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold border border-orange-500/30">
              🔥 {userProfile?.dailyStreak || 0} Days
            </span>
          </div>

          {/* 7 Day streak dots */}
          <div className="grid grid-cols-7 gap-1.5 my-3">
            {DAILY_REWARDS_TABLE.map((item) => {
              const isPastOrCurrent = item.day <= (userProfile?.dailyStreak ? ((userProfile.dailyStreak - 1) % 7) + 1 : 0);
              return (
                <div
                  key={item.day}
                  className={`p-1.5 rounded-lg text-center flex flex-col items-center justify-center text-[10px] ${
                    isPastOrCurrent
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold'
                      : 'bg-slate-950/60 border border-slate-800 text-slate-500'
                  }`}
                >
                  <span className="text-[9px]">D{item.day}</span>
                  <span className="font-mono text-[10px]">{item.coins}🪙</span>
                </div>
              );
            })}
          </div>

          {claimMessage && (
            <div className="p-2 mb-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] text-center">
              {claimMessage}
            </div>
          )}

          <button
            onClick={handleClaim}
            disabled={claimLoading || !isClaimableToday}
            className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              isClaimableToday
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-800/60 text-slate-400 cursor-not-allowed border border-slate-700/50'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>
              {claimLoading
                ? 'Claiming...'
                : isClaimableToday
                ? `Claim Day ${nextReward.day} (+${nextReward.coins} 🪙)`
                : 'Claimed Today ✓'}
            </span>
          </button>
        </div>

        {/* Level & XP Progression Card */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Account Rank</div>
                <div className="text-[10px] text-cyan-400 font-semibold">{levelInfo.title}</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-extrabold border border-cyan-500/30">
              Level {levelInfo.level}
            </span>
          </div>

          <div className="my-2">
            <div className="flex justify-between text-[11px] text-slate-300 mb-1.5 font-medium">
              <span>XP Progress</span>
              <span className="font-mono text-slate-400">
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP ({levelInfo.progressPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Next rank unlocks bonus perks</span>
            <button
              onClick={() => onSelectTab('achievements')}
              className="text-cyan-400 hover:underline font-semibold"
            >
              Achievements →
            </button>
          </div>
        </div>

        {/* Live Provider Engine Status Card */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Engine Health</div>
                <div className="text-[10px] text-slate-400">Multi-node Failover Pool</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>ONLINE</span>
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300 my-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Nodes Active:</span>
              <span className="font-semibold text-white">Mail.gw + Mail.tm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">HTML Sandbox:</span>
              <span className="font-semibold text-cyan-300">DOMPurify Hardened</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Auto Polling:</span>
              <span className="font-semibold text-emerald-300">Every 8 Seconds</span>
            </div>
          </div>

          <button
            onClick={onRefreshInbox}
            disabled={isRefreshing}
            className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center justify-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Inbox Now'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Split: Recent Emails & Economy Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Received Emails Preview */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Recent Inbox Messages</h3>
            </div>
            <button
              onClick={() => onSelectTab('inbox')}
              className="text-xs text-cyan-400 hover:underline font-semibold flex items-center gap-1"
            >
              <span>View All ({messages.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <Inbox className="w-8 h-8 text-slate-600 mb-2" />
              <div className="text-xs font-semibold text-slate-400">Your inbox is empty</div>
              <p className="text-[11px] text-slate-500 mt-0.5 max-w-xs">
                Send an email or verification code to <span className="font-mono text-cyan-300">{mailbox?.address}</span> to see it here live!
              </p>
            </div>
          ) : (
            <div className="space-y-2 flex-1">
              {messages.slice(0, 4).map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => onSelectMessage(msg)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    !msg.seen
                      ? 'bg-slate-950/80 border-cyan-500/40 hover:border-cyan-400'
                      : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white truncate">
                        {msg.from.name || msg.from.address}
                      </span>
                      {!msg.seen && (
                        <span className="px-1.5 py-0.2 rounded bg-cyan-500 text-slate-950 font-bold text-[9px]">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-300 truncate mt-0.5">
                      {msg.subject || '(No Subject)'}
                    </div>
                  </div>

                  {msg.detectedOtp ? (
                    <button
                      onClick={(e) => onCopyOtp(msg.detectedOtp!.code, e)}
                      className="px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono font-bold text-xs hover:bg-purple-500 hover:text-white transition-colors shrink-0"
                    >
                      {copiedOtp === msg.detectedOtp.code ? 'Copied ✓' : `OTP: ${msg.detectedOtp.code}`}
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-500 shrink-0">
                      {new Date(msg.receivedAtTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Economy Activity Preview */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Recent Economy Ledger</h3>
            </div>
            <button
              onClick={() => onSelectTab('economy')}
              className="text-xs text-amber-400 hover:underline font-semibold flex items-center gap-1"
            >
              <span>Ledger ({transactions.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {transactions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <Coins className="w-8 h-8 text-slate-600 mb-2" />
              <div className="text-xs font-semibold text-slate-400">No economy activity yet</div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Claim your daily reward or complete achievements to earn Samaksh Coins.
              </p>
            </div>
          ) : (
            <div className="space-y-2 flex-1">
              {transactions.slice(0, 4).map((tx) => (
                <div
                  key={tx.id}
                  className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">
                      {tx.reason}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {new Date(tx.createdAt).toLocaleDateString()} at {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold shrink-0 ${
                      tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} 🪙
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
