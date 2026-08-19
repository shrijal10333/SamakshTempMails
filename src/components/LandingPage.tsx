import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  ExternalLink,
  Flame,
  Globe,
  Inbox,
  KeyRound,
  Lock,
  Mail,
  Plus,
  QrCode,
  RefreshCw,
  Shield,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { EmailSummary, MailboxInfo } from '../types.js';

interface LandingPageProps {
  mailbox: MailboxInfo | null;
  messages: EmailSummary[];
  isRefreshing: boolean;
  countdownSeconds: number;
  onGenerateNew: () => void;
  onRefreshInbox: () => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onSelectMessage: (msg: EmailSummary) => void;
  onEnterDashboardAsGuest: () => void;
  onCopyOtp: (otp: string, e?: React.MouseEvent) => void;
  copiedOtp: string | null;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  mailbox,
  messages,
  isRefreshing,
  countdownSeconds,
  onGenerateNew,
  onRefreshInbox,
  onOpenAuthModal,
  onSelectMessage,
  onEnterDashboardAsGuest,
  onCopyOtp,
  copiedOtp,
}) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopyEmail = () => {
    if (!mailbox?.address) return;
    navigator.clipboard.writeText(mailbox.address);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="relative z-10 min-h-screen bg-slate-950/80 text-slate-200 font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navigation */}
      <header className="h-16 px-4 sm:px-8 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
            <Mail className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm sm:text-base text-white tracking-tight">
            Samaksh <span className="text-cyan-400">TempMail</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onOpenAuthModal('login')}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => onOpenAuthModal('register')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-1"
          >
            <span>Get Started Free</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-16 px-4 sm:px-6 max-w-6xl mx-auto text-center overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[300px] bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[350px] h-[250px] bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Next-Generation Disposable Email Engine & Gamified Rewards</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none">
            Temporary Email.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
              Smarter. Faster. Yours.
            </span>
          </h1>

          <p className="text-xs sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Generate zero-spam disposable addresses in 1 second. Extract verification OTPs instantly, save persistent mailboxes, and earn Samaksh Coins for maintaining your privacy.
          </p>
        </div>

        {/* Live Instant TempMail Widget Hero Card */}
        <div className="mt-8 max-w-3xl mx-auto p-5 sm:p-7 rounded-3xl bg-slate-900/90 border-2 border-cyan-500/40 shadow-2xl shadow-cyan-500/10 backdrop-blur-2xl text-left relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Live Active Temporary Address
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <RefreshCw className={`w-3 h-3 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Polling every {countdownSeconds}s</span>
            </div>
          </div>

          {/* Email Address Display Box */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="font-mono text-sm sm:text-lg font-black text-white truncate" title={mailbox?.address}>
              {mailbox?.address || 'Provisioning address...'}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleCopyEmail}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-cyan-500/20 flex items-center justify-center gap-1.5 transition-all"
              >
                {isCopied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                <span>{isCopied ? 'Copied!' : 'Copy Email'}</span>
              </button>
              <button
                onClick={onGenerateNew}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
                title="Change address"
              >
                <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                <span>New</span>
              </button>
            </div>
          </div>

          {/* Quick Inbox Preview Inside Hero */}
          <div className="mt-5 pt-5 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-white">
                  Incoming Messages ({messages.length})
                </span>
              </div>
              <button
                onClick={onRefreshInbox}
                className="text-[11px] text-cyan-400 hover:underline font-semibold flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Sync Now</span>
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="py-8 text-center rounded-2xl bg-slate-950/60 border border-slate-800/60 flex flex-col items-center justify-center">
                <Mail className="w-7 h-7 text-slate-600 mb-1.5" />
                <div className="text-xs font-semibold text-slate-300">Waiting for incoming emails...</div>
                <p className="text-[11px] text-slate-500 mt-0.5 max-w-xs">
                  Copy your address above and send a test verification email. It will show up here automatically!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {messages.slice(0, 3).map((msg) => (
                  <div
                    key={msg.id}
                    onClick={() => onSelectMessage(msg)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {msg.from.name || msg.from.address}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">{msg.subject || '(No Subject)'}</div>
                    </div>

                    {msg.detectedOtp && (
                      <button
                        onClick={(e) => onCopyOtp(msg.detectedOtp!.code, e)}
                        className="px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono text-xs font-bold shrink-0"
                      >
                        {copiedOtp === msg.detectedOtp.code ? 'Copied ✓' : `OTP: ${msg.detectedOtp.code}`}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Enter Dashboard Full View */}
            <div className="mt-4 pt-3 flex items-center justify-between">
              <button
                onClick={onEnterDashboardAsGuest}
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Enter Full Workspace Mode</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onOpenAuthModal('register')}
                className="text-xs font-semibold text-amber-300 hover:underline flex items-center gap-1"
              >
                <span>Register for 100 🪙 Bonus</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillar Highlights */}
      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Engineered for Extreme Privacy & Speed
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl mx-auto">
            Everything you need in a disposable email platform with production-level multi-node reliability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">Instant OTP Extraction</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Never hunt through paragraph text again. Our smart heuristics detect 4-to-8 digit codes and surface a 1-click clipboard button immediately.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">Samaksh Coins Economy</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Earn currency through daily claim streaks, inbox receipts, and achievements. Spend coins on exclusive titles, badges, and cyber themes in the shop.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">DOMPurify HTML Sandbox</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Email HTML is strictly stripped of trackers, scripts, and phishing payloads before rendering, preserving your security at all times.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="py-12 px-4 sm:px-6 bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border-t border-slate-800">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Ready to Take Control of Your Inbox?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Create an account in 10 seconds to unlock multi-mailbox persistence, daily rewards, achievements, and leaderboard rankings.
          </p>
          <button
            onClick={() => onOpenAuthModal('register')}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-xl shadow-cyan-500/20 transition-all inline-flex items-center gap-2"
          >
            <span>Create Free Account (+100 🪙)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
