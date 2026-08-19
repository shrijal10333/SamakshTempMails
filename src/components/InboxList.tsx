import { AlertCircle, Check, Clock, Copy, Filter, Inbox, KeyRound, Mail, Paperclip, RefreshCw, Search, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { EmailSummary } from '../types.js';

interface InboxListProps {
  messages: EmailSummary[];
  isLoading: boolean;
  isInitialLoading: boolean;
  error: string | null;
  selectedMessageId: string | null;
  onSelectMessage: (message: EmailSummary) => void;
  onDeleteMessage: (e: React.MouseEvent, messageId: string) => void;
  onRefresh: () => void;
  onCopyOtp: (e: React.MouseEvent, otp: string) => void;
  copiedOtp: string | null;
}

export const InboxList: React.FC<InboxListProps> = ({
  messages,
  isLoading,
  isInitialLoading,
  error,
  selectedMessageId,
  onSelectMessage,
  onDeleteMessage,
  onRefresh,
  onCopyOtp,
  copiedOtp,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'otp' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMessages = messages.filter((msg) => {
    // Filter type
    if (filterType === 'otp' && !msg.detectedOtp) return false;
    if (filterType === 'unread' && msg.seen) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchSubject = msg.subject?.toLowerCase().includes(q);
      const matchSender = msg.from?.name?.toLowerCase().includes(q) || msg.from?.address?.toLowerCase().includes(q);
      const matchIntro = msg.intro?.toLowerCase().includes(q);
      const matchOtp = msg.detectedOtp?.code?.toLowerCase().includes(q);
      return matchSubject || matchSender || matchIntro || matchOtp;
    }

    return true;
  });

  const otpCount = messages.filter((m) => Boolean(m.detectedOtp)).length;
  const unreadCount = messages.filter((m) => !m.seen).length;

  return (
    <div className="w-full max-w-4xl mx-auto mb-10">
      <div className="glass-panel rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Inbox Bar Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Inbox className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Received Inbox</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                  {messages.length}
                </span>
              </h2>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search inbox..."
                className="w-36 sm:w-48 bg-slate-950/80 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                  filterType === 'all' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                All ({messages.length})
              </button>
              <button
                onClick={() => setFilterType('otp')}
                className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 ${
                  filterType === 'otp' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <KeyRound className="w-3 h-3 text-cyan-400" />
                <span>OTPs ({otpCount})</span>
              </button>
              <button
                onClick={() => setFilterType('unread')}
                className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                  filterType === 'unread' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>
          </div>
        </div>

        {/* Inbox Content Area */}
        <div>
          {/* Error Banner */}
          {error && (
            <div className="p-4 bg-rose-950/40 border-b border-rose-800/40 flex items-center justify-between gap-3 text-xs text-rose-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={onRefresh}
                className="px-2.5 py-1 rounded bg-rose-900/60 hover:bg-rose-800 text-white font-medium transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {/* Initial Loading Skeleton */}
          {isInitialLoading && messages.length === 0 ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex items-start gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
                  <div className="w-10 h-10 rounded-full bg-slate-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-800 rounded w-1/4" />
                    <div className="h-4 bg-slate-800 rounded w-3/4" />
                    <div className="h-3 bg-slate-800 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredMessages.length > 0 ? (
            /* Email List */
            <div className="divide-y divide-slate-800/60">
              {filteredMessages.map((msg) => {
                const isSelected = selectedMessageId === msg.id;
                const formattedDate = new Date(msg.receivedAtTimestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={msg.id}
                    onClick={() => onSelectMessage(msg)}
                    className={`p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-cyan-950/30 border-l-4 border-l-cyan-500'
                        : 'hover:bg-slate-900/50'
                    } ${!msg.seen ? 'bg-slate-900/20' : ''}`}
                  >
                    {/* Left: Sender & Subject */}
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 font-bold text-sm shrink-0 shadow-sm">
                        {msg.from?.name?.charAt(0).toUpperCase() || msg.from?.address?.charAt(0).toUpperCase() || 'E'}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-bold text-sm text-white truncate max-w-[200px] sm:max-w-xs">
                            {msg.from?.name || msg.from?.address}
                          </span>
                          {!msg.seen && (
                            <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" title="Unread message" />
                          )}
                          {msg.hasAttachments && (
                            <span title="Has attachments" className="inline-flex items-center shrink-0">
                              <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                            </span>
                          )}
                        </div>

                        <div className="font-medium text-sm text-slate-200 truncate max-w-md">
                          {msg.subject || '(No Subject)'}
                        </div>

                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5 font-normal">
                          {msg.intro || 'Click to view full message content...'}
                        </p>
                      </div>
                    </div>

                    {/* Right: OTP Highlight & Action */}
                    <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                      {/* Detected OTP Capsule */}
                      {msg.detectedOtp && (
                        <div className="flex items-center gap-1.5 p-1 px-2.5 rounded-lg bg-gradient-to-r from-cyan-950/80 to-sky-950/80 border border-cyan-500/40 shadow-sm animate-pulse-subtle">
                          <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="font-mono font-bold text-xs text-cyan-200 tracking-wider">
                            {msg.detectedOtp.code}
                          </span>
                          <button
                            id={`btn-copy-otp-${msg.id}`}
                            onClick={(e) => onCopyOtp(e, msg.detectedOtp!.code)}
                            title="Copy OTP Code"
                            className="ml-1 p-1 rounded hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-200 transition-colors"
                          >
                            {copiedOtp === msg.detectedOtp.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      )}

                      {/* Time */}
                      <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {formattedDate}
                      </span>

                      {/* Delete item button */}
                      <button
                        onClick={(e) => onDeleteMessage(e, msg.id)}
                        title="Delete this email"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Empty State Waiting for Emails */
            <div className="py-14 px-6 text-center">
              <div className="relative inline-flex items-center justify-center mb-5">
                {/* Radar Scanning Rings */}
                <div className="w-20 h-20 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-cyan-500/20 flex items-center justify-center animate-ping opacity-25" />
                  <Mail className="w-8 h-8 text-cyan-400 absolute" />
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">
                Waiting for incoming emails...
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mb-5 leading-relaxed">
                Send an email, register on a website, or request an OTP to your temporary address.
                Your emails will automatically show up here in real time.
              </p>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400">
                <RefreshCw className={`w-3 h-3 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Auto-syncing every 8 seconds</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
