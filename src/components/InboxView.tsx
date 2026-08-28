import {
  Check,
  CheckCheck,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Filter,
  Inbox,
  Key,
  KeyRound,
  Link2,
  Mail,
  Paperclip,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { EmailSummary, MailboxInfo } from '../types.js';

interface InboxViewProps {
  mailbox: MailboxInfo | null;
  messages: EmailSummary[];
  isRefreshing: boolean;
  countdownSeconds: number;
  error?: string | null;
  selectedMessageId?: string | null;
  onRefresh: () => void;
  onSelectMessage: (msg: EmailSummary) => void;
  onDeleteMessage: (msgId: string) => void;
  onCopyOtp: (otp: string, e?: React.MouseEvent) => void;
  copiedOtp: string | null;
  onGenerateNew?: () => void;
  onOpenQr?: () => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  mailbox,
  messages,
  isRefreshing,
  countdownSeconds,
  error,
  selectedMessageId,
  onRefresh,
  onSelectMessage,
  onDeleteMessage,
  onCopyOtp,
  copiedOtp,
  onGenerateNew,
  onOpenQr,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unread' | 'otp' | 'attachments'>('all');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const handleCopyKey = () => {
    if (!mailbox?.transferKey) return;
    navigator.clipboard.writeText(mailbox.transferKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const unreadCount = messages.filter((m) => !m.seen).length;
  const otpCount = messages.filter((m) => m.detectedOtp).length;
  const attachmentsCount = messages.filter((m) => m.hasAttachments).length;

  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      // Filter tab
      if (filterMode === 'unread' && msg.seen) return false;
      if (filterMode === 'otp' && !msg.detectedOtp) return false;
      if (filterMode === 'attachments' && !msg.hasAttachments) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesFrom = (msg.from.name || '').toLowerCase().includes(q) || msg.from.address.toLowerCase().includes(q);
        const matchesSubject = (msg.subject || '').toLowerCase().includes(q);
        const matchesIntro = (msg.intro || '').toLowerCase().includes(q);
        const matchesOtp = msg.detectedOtp?.code.toLowerCase().includes(q);
        return matchesFrom || matchesSubject || matchesIntro || Boolean(matchesOtp);
      }

      return true;
    });
  }, [messages, filterMode, searchQuery]);

  const handleCopyEmail = () => {
    if (!mailbox?.address) return;
    navigator.clipboard.writeText(mailbox.address);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Top Banner with Mailbox & Auto-refresh status */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-500/30">
            <Inbox className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Live Real-Time Inbox</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Auto-sync in {countdownSeconds}s</span>
              </span>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5 flex-wrap">
              <span>Active Address:</span>
              <span className="font-mono text-cyan-300 font-bold truncate">
                {mailbox?.address || 'No active mailbox'}
              </span>
              {mailbox && (
                <>
                  <button
                    onClick={handleCopyEmail}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold flex items-center gap-1 border border-slate-700 transition-colors"
                  >
                    {copiedEmail ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-cyan-400" />}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                  {mailbox.transferKey && (
                    <button
                      onClick={handleCopyKey}
                      title="Copy Secret Transfer Key to add this mailbox on another device"
                      className="px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-mono text-[11px] font-semibold flex items-center gap-1 border border-amber-500/30 transition-colors"
                    >
                      <Key className="w-3 h-3 text-amber-400" />
                      <span>{copiedKey ? 'Key Copied!' : `Key: ${mailbox.transferKey}`}</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Checking...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800 overflow-x-auto custom-scrollbar">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
              filterMode === 'all'
                ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({messages.length})
          </button>
          <button
            onClick={() => setFilterMode('unread')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
              filterMode === 'unread'
                ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Unread</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-cyan-900 text-cyan-200 text-[10px]">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setFilterMode('otp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
              filterMode === 'otp'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-sm font-bold'
                : 'text-purple-400 hover:text-purple-300'
            }`}
          >
            <KeyRound className="w-3 h-3" />
            <span>OTPs ({otpCount})</span>
          </button>
          <button
            onClick={() => setFilterMode('attachments')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
              filterMode === 'attachments'
                ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Paperclip className="w-3 h-3" />
            <span>Files ({attachmentsCount})</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sender, OTP, subject..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-900/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
          />
        </div>
      </div>

      {/* Messages List Container */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800/80 overflow-hidden shadow-xl">
        {filteredMessages.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/50 text-slate-500 flex items-center justify-center mb-3">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-300">
              {searchQuery ? 'No messages match your search' : 'No emails received yet'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              {searchQuery
                ? 'Try searching with a different term or clear the filter.'
                : 'Incoming messages sent to your temporary address will appear here within seconds.'}
            </p>

            {!searchQuery && mailbox && (
              <div className="mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <span>Send verification email to:</span>
                <span className="font-mono font-bold text-cyan-300">{mailbox.address}</span>
                <button
                  onClick={handleCopyEmail}
                  className="p-1 text-cyan-400 hover:text-cyan-300"
                  title="Copy address"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {filteredMessages.map((msg) => (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg)}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-all ${
                  !msg.seen
                    ? 'bg-slate-950/80 hover:bg-slate-950 border-l-4 border-l-cyan-400'
                    : 'hover:bg-slate-800/30'
                }`}
              >
                {/* Left: Sender & Content Preview */}
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-700 border border-slate-700 flex items-center justify-center font-bold text-xs text-cyan-400 shrink-0 shadow-sm">
                    {msg.from.name ? msg.from.name.charAt(0).toUpperCase() : msg.from.address.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs sm:text-sm text-white truncate">
                        {msg.from.name || msg.from.address}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate font-mono">
                        &lt;{msg.from.address}&gt;
                      </span>
                      {!msg.seen && (
                        <span className="px-1.5 py-0.2 rounded bg-cyan-500 text-slate-950 text-[9px] font-extrabold">
                          UNREAD
                        </span>
                      )}
                      {msg.hasAttachments && (
                        <span className="p-1 rounded bg-slate-800 text-slate-400 text-[10px] flex items-center gap-0.5">
                          <Paperclip className="w-3 h-3 text-cyan-400" />
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-semibold text-slate-200 mt-1 truncate">
                      {msg.subject || '(No Subject)'}
                    </div>

                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {msg.intro || 'Click to view full message content and extracted links...'}
                    </p>
                  </div>
                </div>

                {/* Right: OTP Quick Copy Badge & Timestamp / Action */}
                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  {msg.detectedOtp && (
                    <button
                      onClick={(e) => onCopyOtp(msg.detectedOtp!.code, e)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-indigo-500/20 border border-cyan-400/50 text-cyan-200 hover:border-cyan-300 font-mono font-black text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-lg shadow-cyan-500/10 active:scale-95"
                      title="Click to copy OTP"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                      <span>{copiedOtp === msg.detectedOtp.code ? 'Copied ✓' : `OTP: ${msg.detectedOtp.code}`}</span>
                    </button>
                  )}

                  <div className="text-right">
                    <div className="text-[11px] text-slate-400 font-medium">
                      {new Date(msg.receivedAtTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="text-[9px] text-slate-500">
                      {new Date(msg.receivedAtTimestamp).toLocaleDateString()}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteMessage(msg.id);
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
