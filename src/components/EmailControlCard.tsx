import { Check, ChevronDown, Clock, Copy, Globe, Key, Plus, QrCode, RefreshCw, Sparkles, Trash2, User } from 'lucide-react';
import React, { useState } from 'react';
import { MailboxInfo } from '../types.js';

interface EmailControlCardProps {
  mailbox: MailboxInfo | null;
  domains: string[];
  isLoadingDomains: boolean;
  isCreating: boolean;
  isRefreshing: boolean;
  lastRefreshed: Date | null;
  countdownSeconds: number;
  messageCount: number;
  onCopyEmail: () => void;
  isCopied: boolean;
  onCreateNew: (domain?: string, customUsername?: string) => void;
  onOpenRestoreModal?: () => void;
  onRefresh: () => void;
  onDeleteMailbox: () => void;
  onOpenQr: () => void;
}

export const EmailControlCard: React.FC<EmailControlCardProps> = ({
  mailbox,
  domains,
  isLoadingDomains,
  isCreating,
  isRefreshing,
  lastRefreshed,
  countdownSeconds,
  messageCount,
  onCopyEmail,
  isCopied,
  onCreateNew,
  onOpenRestoreModal,
  onRefresh,
  onDeleteMailbox,
  onOpenQr,
}) => {
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [customUsername, setCustomUsername] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState(false);

  const handleCopyKey = () => {
    if (!mailbox?.transferKey) return;
    navigator.clipboard.writeText(mailbox.transferKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateNew(selectedDomain || undefined, customUsername.trim() || undefined);
    setShowCustomizer(false);
    setCustomUsername('');
  };

  const formattedTime = mailbox?.createdAt
    ? new Date(mailbox.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className="w-full max-w-4xl mx-auto mb-6">
      <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-700/80 shadow-2xl relative overflow-hidden">
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-80" />

        {/* Card Header Info */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800/80 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-semibold text-slate-200">Active Disposable Address</span>
            {mailbox && (
              <span className="text-slate-400 flex items-center gap-1 ml-2">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Created at {formattedTime}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Countdown / Polling indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/90 border border-slate-800 text-slate-400">
              <RefreshCw className={`w-3 h-3 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Next sync in <span className="font-mono text-cyan-300 font-semibold">{countdownSeconds}s</span></span>
            </div>

            {/* Inbox message counter */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 font-semibold">
              <span>{messageCount} {messageCount === 1 ? 'Message' : 'Messages'}</span>
            </div>
          </div>
        </div>

        {/* Main Email Display Bar */}
        <div className="flex flex-col md:flex-row items-stretch gap-3">
          {/* Email Address Box */}
          <div className="flex-1 min-w-0 flex items-center bg-slate-950/80 border border-slate-700/80 rounded-xl px-4 py-3.5 shadow-inner group focus-within:border-cyan-500/60 transition-all">
            <span className="text-slate-400 mr-3 font-semibold text-sm select-none">@</span>
            <input
              id="active-email-address-input"
              type="text"
              readOnly
              value={isCreating ? 'Generating new address...' : mailbox?.address || 'No active address'}
              className="w-full bg-transparent font-mono text-base sm:text-lg font-bold text-white focus:outline-none select-all truncate tracking-wide"
            />
            {mailbox && (
              <button
                id="btn-show-qr-code"
                onClick={onOpenQr}
                title="Show QR Code for mobile"
                className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors ml-2"
              >
                <QrCode className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Large Copy Email Button */}
          <button
            id="btn-copy-email-address"
            onClick={onCopyEmail}
            disabled={!mailbox || isCreating}
            className={`px-6 py-3.5 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all shadow-lg select-none ${
              isCopied
                ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25 scale-[1.02]'
                : 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/20 hover:shadow-cyan-500/35 active:scale-98'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isCopied ? (
              <>
                <Check className="w-5 h-5 stroke-[2.5]" />
                <span>Copied Email!</span>
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                <span>Copy Email</span>
              </>
            )}
          </button>
        </div>

        {/* Action Controls Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/60">
          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Random New Email */}
            <button
              id="btn-random-new-email"
              onClick={() => onCreateNew()}
              disabled={isCreating}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all hover:border-slate-600 disabled:opacity-50"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>{isCreating ? 'Creating...' : 'New Random Email'}</span>
            </button>

            {/* Custom Name / Domain Switcher Toggle */}
            <button
              id="btn-toggle-custom-email"
              onClick={() => setShowCustomizer(!showCustomizer)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all hover:border-slate-600"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>Customize Alias & Domain</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showCustomizer ? 'rotate-180' : ''}`} />
            </button>

            {/* Add / Restore / Transfer Mailbox button */}
            {onOpenRestoreModal && (
              <button
                id="btn-restore-existing-email"
                onClick={onOpenRestoreModal}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all hover:border-cyan-500/40"
              >
                <Key className="w-3.5 h-3.5 text-cyan-400" />
                <span>Add / Transfer Email</span>
              </button>
            )}

            {/* Secret Transfer Key Quick Copy */}
            {mailbox?.transferKey && (
              <button
                id="btn-copy-transfer-key"
                onClick={handleCopyKey}
                title="Copy Secret Transfer Key for restoring or moving email"
                className="px-2.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Key className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono text-[11px]">{copiedKey ? 'Key Copied!' : 'Transfer Key'}</span>
              </button>
            )}

            {/* Delete / Abandon Mailbox */}
            {mailbox && (
              <button
                id="btn-delete-mailbox"
                onClick={onDeleteMailbox}
                title="Discard current mailbox and unlock for transfer"
                className="p-2 rounded-xl bg-slate-900/60 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-800/50 text-slate-400 hover:text-rose-400 text-xs transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Refresh Inbox Button */}
          <div className="flex items-center gap-2">
            {lastRefreshed && (
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Last checked: {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            <button
              id="btn-refresh-inbox"
              onClick={onRefresh}
              disabled={!mailbox || isRefreshing}
              className="px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all hover:border-cyan-500/40 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Checking...' : 'Refresh Inbox'}</span>
            </button>
          </div>
        </div>

        {/* Expandable Custom Alias / Domain Drawer */}
        {showCustomizer && (
          <form
            onSubmit={handleCustomSubmit}
            className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-cyan-500/30 animate-in slide-in-from-top-2"
          >
            <div className="flex items-center gap-2 mb-3 text-xs font-bold text-cyan-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Choose Custom Username & Domain</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              {/* Custom Username Input */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Username / Prefix</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customUsername}
                    onChange={(e) => setCustomUsername(e.target.value)}
                    placeholder="e.g. testing.samaksh"
                    pattern="[a-zA-Z0-9._-]+"
                    maxLength={24}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Domain Dropdown */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Select Domain</label>
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={selectedDomain}
                    onChange={(e) => setSelectedDomain(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 appearance-none"
                  >
                    <option value="samakshtempmail.cyou">@samakshtempmail.cyou (Primary Custom Domain)</option>
                    {domains
                      .filter((d) => d.toLowerCase() !== 'samakshtempmail.cyou')
                      .map((dom) => (
                        <option key={dom} value={dom}>
                          @{dom}
                        </option>
                      ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomizer(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors"
              >
                {isCreating ? 'Creating...' : 'Create Custom Email'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
