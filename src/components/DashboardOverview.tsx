import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Globe,
  History,
  Inbox,
  KeyRound,
  Mail,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { DashboardTab, EmailSummary, MailboxInfo, MailboxRecord } from '../types.js';

interface DashboardOverviewProps {
  mailbox?: MailboxInfo | null;
  currentMailbox?: MailboxInfo | null;
  userMailboxes?: any[];
  history?: MailboxRecord[];
  messages: EmailSummary[];
  transactions?: any[];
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
  history = [],
  messages,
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
  const { userProfile } = useAuth();
  const [isCopied, setIsCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const unreadCount = messages.filter((m) => !m.seen).length;
  const otpMessages = messages.filter((m) => m.detectedOtp);

  const handleCopyEmail = () => {
    if (!mailbox?.address) return;
    navigator.clipboard.writeText(mailbox.address);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner / Hero Active Mailbox Hub */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Active Temporary Inbox</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-mono">
                Auto-sync in {countdownSeconds}s
              </span>
            </div>

            <div className="pt-1">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Your Exclusive Disposable Address
              </div>
              <div className="mt-1 flex items-center gap-3 flex-wrap">
                <span className="font-mono text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight break-all select-all">
                  {mailbox ? mailbox.address : 'Generating inbox...'}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 pt-1">
              Guaranteed unique to you. No other user can claim or access this address. All incoming OTP verification codes are extracted instantly.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={handleCopyEmail}
              disabled={!mailbox}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              {isCopied ? <Check className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4" />}
              <span>{isCopied ? 'Copied to Clipboard!' : 'Copy Address'}</span>
            </button>

            <button
              onClick={() => setShowQr(!showQr)}
              disabled={!mailbox}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs transition-colors disabled:opacity-50"
              title="Show QR Code"
            >
              <QrCode className="w-4 h-4" />
            </button>

            <button
              onClick={onGenerateNew || (() => onSelectTab('create-email'))}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>Change / New Email</span>
            </button>

            <button
              onClick={onRefreshInbox}
              disabled={isRefreshing}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs transition-colors disabled:opacity-50"
              title="Sync Inbox"
            >
              <RefreshCw className={`w-4 h-4 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* QR Code Popdown */}
        {showQr && mailbox && (
          <div className="mt-6 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center gap-4 animate-in fade-in">
            <div className="bg-white p-2.5 rounded-xl shadow-lg">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(mailbox.address)}`}
                alt="QR Code"
                className="w-28 h-28"
              />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Scan to Share or Send to this Mailbox</div>
              <div className="font-mono text-[11px] text-cyan-300 mt-0.5 break-all">{mailbox.address}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                Directly receive registration emails, account verifications, and one-time passwords without leaking your real identity.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4 Focused Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* 1. Inbox Messages */}
        <div
          onClick={() => onSelectTab('inbox')}
          className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl flex flex-col justify-between cursor-pointer transition-all shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Inbox Messages
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {messages.length}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              <span className="text-cyan-400 font-bold">{unreadCount} unread</span> • Live stream
            </div>
          </div>
          <div className="text-[11px] text-cyan-400 font-semibold flex items-center gap-1">
            <span>Open Inbox</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* 2. Real-Time Verified OTPs */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Verified OTPs
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-purple-300">
              {otpMessages.length}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Filtered strict verification codes
            </div>
          </div>
          <div className="text-[10px] text-purple-300 font-medium flex items-center gap-1">
            <Zap className="w-3 h-3 text-purple-400" />
            <span>Instant 1-Click Copy</span>
          </div>
        </div>

        {/* 3. Claimed Inboxes in History */}
        <div
          onClick={() => onSelectTab('history')}
          className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl flex flex-col justify-between cursor-pointer transition-all shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Saved Inboxes
            </span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {history.length || (mailbox ? 1 : 0)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Persistent mailbox ledger
            </div>
          </div>
          <div className="text-[11px] text-cyan-400 font-semibold flex items-center gap-1">
            <span>View Full History</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* 4. Privacy & Exclusivity Status */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Security Shield
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Exclusive Ownership</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Zero cross-user collision
            </div>
          </div>
          <div className="text-[10px] text-emerald-400 font-medium">
            HTML Sanitized & Protected
          </div>
        </div>
      </div>

      {/* Live Detected OTP Code Cards Stream (If any) */}
      {otpMessages.length > 0 && (
        <div className="p-5 rounded-2xl bg-purple-950/20 border border-purple-500/30 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Live Detected OTP Verification Codes</h3>
            </div>
            <span className="text-[11px] text-purple-300 font-semibold">
              {otpMessages.length} code{otpMessages.length > 1 ? 's' : ''} detected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {otpMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-3.5 rounded-xl bg-slate-900 border border-purple-500/40 hover:border-purple-400 transition-all flex items-center justify-between gap-3 shadow-md"
              >
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400 truncate">
                    {msg.from.name || msg.from.address}
                  </div>
                  <div className="font-mono text-xl font-extrabold text-purple-300 tracking-wider mt-0.5">
                    {msg.detectedOtp?.code}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {new Date(msg.receivedAtTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                <button
                  onClick={(e) => onCopyOtp(msg.detectedOtp!.code, e)}
                  className="px-3 py-2 rounded-lg bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs flex items-center gap-1 transition-all shrink-0 shadow-sm"
                >
                  {copiedOtp === msg.detectedOtp?.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy OTP</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Split: Recent Emails & Quick Mailbox Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Received Emails Preview */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col shadow-xl">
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
              <Inbox className="w-10 h-10 text-slate-700 mb-2" />
              <div className="text-xs font-semibold text-slate-400">Your active inbox is waiting for incoming mail</div>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                Send an email or confirmation code to <span className="font-mono text-cyan-300">{mailbox?.address}</span> to see it appear in real time!
              </p>
            </div>
          ) : (
            <div className="space-y-2 flex-1">
              {messages.slice(0, 5).map((msg) => (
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

        {/* Quick Mailbox Switcher (Past & Present Emails) */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Your Mailboxes Ledger</h3>
            </div>
            <button
              onClick={() => onSelectTab('history')}
              className="text-xs text-cyan-400 hover:underline font-semibold flex items-center gap-1"
            >
              <span>View All ({history.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <History className="w-10 h-10 text-slate-700 mb-2" />
              <div className="text-xs font-semibold text-slate-400">No previous mailboxes</div>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                Whenever you generate a new temporary mailbox, it is preserved here so you can easily switch back to it at any time.
              </p>
            </div>
          ) : (
            <div className="space-y-2 flex-1">
              {history.slice(0, 5).map((mb) => {
                const isActive = mailbox?.address.toLowerCase() === mb.address.toLowerCase();

                return (
                  <div
                    key={mb.id}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-cyan-500/10 border-cyan-500/50'
                        : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-900'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white truncate">
                          {mb.address}
                        </span>
                        {isActive && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 font-bold text-[9px]">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Created: {new Date(mb.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    {!isActive && onSelectMailbox && (
                      <button
                        onClick={() => onSelectMailbox(mb)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 text-xs font-semibold border border-slate-700 transition-colors shrink-0"
                      >
                        Switch
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
