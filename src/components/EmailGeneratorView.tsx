import {
  ArrowRight,
  Check,
  Copy,
  Filter,
  Globe,
  Key,
  Layers,
  Mail,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { MailboxInfo } from '../types.js';

interface EmailGeneratorViewProps {
  domains: string[];
  isLoadingDomains: boolean;
  isCreating?: boolean;
  onGenerate: (customUsername?: string, domain?: string) => Promise<MailboxInfo | null>;
  onOpenRestoreModal?: () => void;
  onSuccessNavigateInbox?: () => void;
  onReloadDomains?: () => void;
}

export const EmailGeneratorView: React.FC<EmailGeneratorViewProps> = ({
  domains,
  isLoadingDomains,
  isCreating = false,
  onGenerate,
  onOpenRestoreModal,
  onSuccessNavigateInbox,
  onReloadDomains,
}) => {
  const { userProfile } = useAuth();
  const [customUsername, setCustomUsername] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>(() => domains[0] || 'westcast-systems.com');
  const [domainFilter, setDomainFilter] = useState<'all' | 'custom' | 'otp' | 'privacy'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [createdMailbox, setCreatedMailbox] = useState<MailboxInfo | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // Sync selected domain when domain list updates
  useEffect(() => {
    if (domains.length > 0 && (!selectedDomain || !domains.includes(selectedDomain))) {
      setSelectedDomain(domains[0]);
    }
  }, [domains]);

  // Random word generators for quick alias inspiration
  const randomPrefixes = ['nexus', 'matrix', 'cyber', 'phantom', 'shield', 'stealth', 'shadow', 'vault', 'crypto', 'zero', 'sam', 'inbox', 'drop', 'quick', 'fast'];
  const handleRandomize = () => {
    const p = randomPrefixes[Math.floor(Math.random() * randomPrefixes.length)];
    const randNum = Math.floor(1000 + Math.random() * 9000);
    setCustomUsername(`${p}${randNum}`);
  };

  const handleCreate = async (e?: React.FormEvent, targetDom?: string) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    try {
      const activeDomain = targetDom || selectedDomain || domains[0] || 'westcast-systems.com';
      const mailbox = await onGenerate(customUsername.trim() || undefined, activeDomain);
      if (mailbox) {
        setCreatedMailbox(mailbox);
      }
    } catch (err) {
      console.error('Failed to create mailbox:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!createdMailbox) return;
    navigator.clipboard.writeText(createdMailbox.address);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getDomainTag = (domain: string) => {
    if (domain.includes('samaksh') || domain.includes('cyou')) return { label: 'Primary Custom (Cloudflare Webhook)', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' };
    if (domain.includes('emalupe')) return { label: 'Mail.tm Public MX ⚡ Live OTP', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
    if (domain.includes('getnada') || domain.includes('inboxbear') || domain.includes('airmail') || domain.includes('dropjar') || domain.includes('robot')) {
      return { label: 'GetNada Global MX ⚡ Fast OTP', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' };
    }
    return { label: 'Active Public Live MX', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
  };

  const filteredDomains = domains.filter((d) => {
    if (searchQuery && !d.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (domainFilter === 'custom') return d.includes('samaksh') || d.includes('cyou');
    if (domainFilter === 'otp') return true;
    if (domainFilter === 'privacy') return d.includes('nada') || d.includes('bear') || d.includes('samaksh');
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span>Generate Disposable Email</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Choose from <span className="text-cyan-400 font-semibold">{domains.length}+ live active domains</span> with instant OTP extraction and external service delivery.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenRestoreModal && (
            <button
              type="button"
              onClick={onOpenRestoreModal}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 hover:border-cyan-500/40"
            >
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              <span>Add Existing / Transfer</span>
            </button>
          )}

          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{domains.length} Live Domains Active</span>
          </span>
          {onReloadDomains && (
            <button
              onClick={onReloadDomains}
              disabled={isLoadingDomains}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs transition-colors"
              title="Refresh domain list"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDomains ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Generator Form Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <form onSubmit={(e) => handleCreate(e)} className="space-y-6">
          {/* Custom Username & Domain row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Custom Prefix (Optional)
                </label>
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Randomize</span>
                </button>
              </div>
              <input
                type="text"
                value={customUsername}
                onChange={(e) => setCustomUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                placeholder="e.g. secure_user88"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 font-mono"
              />
              <div className="text-[10px] text-slate-500 mt-1">
                Letters and numbers only. Leave blank for auto-generated alias.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Selected Domain Provider
              </label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-3 w-4 h-4 text-cyan-400" />
                <select
                  value={selectedDomain || (domains.length > 0 ? domains[0] : '')}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 font-mono"
                >
                  {domains.map((dom) => {
                    const tag = getDomainTag(dom);
                    return (
                      <option key={dom} value={dom}>
                        @{dom} ({tag.label})
                      </option>
                    );
                  })}
                  {domains.length === 0 && <option value="">Loading domains...</option>}
                </select>
              </div>
              <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
                <span>Selected: <strong className="text-cyan-300 font-mono">@{selectedDomain || domains[0]}</strong></span>
                <span className="text-emerald-400 font-semibold">Live MX Active</span>
              </div>
            </div>
          </div>

          {/* Quick Domain Picker Grid */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>1-Click Domain Quick-Picker ({domains.length} available)</span>
              </label>

              {/* Filter pills */}
              <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-[10px]">
                <button
                  type="button"
                  onClick={() => setDomainFilter('all')}
                  className={`px-2 py-0.5 rounded font-medium transition-all ${
                    domainFilter === 'all' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All ({domains.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDomainFilter('otp')}
                  className={`px-2 py-0.5 rounded font-medium transition-all ${
                    domainFilter === 'otp' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Live MX
                </button>
                <button
                  type="button"
                  onClick={() => setDomainFilter('custom')}
                  className={`px-2 py-0.5 rounded font-medium transition-all ${
                    domainFilter === 'custom' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Custom
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-52 overflow-y-auto pr-1">
              {filteredDomains.map((dom) => {
                const isSelected = selectedDomain === dom;
                const tag = getDomainTag(dom);

                return (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => {
                      setSelectedDomain(dom);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 group ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 shadow-lg shadow-cyan-500/15 ring-1 ring-cyan-400'
                        : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5 truncate">
                        {isSelected && <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 animate-ping" />}
                        <span className={`truncate ${isSelected ? 'text-cyan-300 font-extrabold' : 'text-slate-200'}`}>
                          @{dom}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full border font-semibold ${tag.color}`}>
                          {tag.label}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center">
                      {isSelected ? (
                        <div className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center font-bold">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-500 group-hover:text-cyan-400 font-medium transition-colors">
                          Pick
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Provisioning Disposable Mailbox on @{selectedDomain || domains[0]}...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Mailbox on @{selectedDomain || domains[0]}</span>
              </>
            )}
          </button>
        </form>

        {/* Success Card if created */}
        {createdMailbox && (
          <div className="mt-6 p-5 rounded-2xl bg-slate-950/90 border border-cyan-500/50 animate-in fade-in duration-300 shadow-xl">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-2">
              <Check className="w-4 h-4" />
              <span>Mailbox Created & Live on @{createdMailbox.domain || selectedDomain}!</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-900 rounded-xl border border-slate-800">
              <div className="font-mono text-sm sm:text-base font-extrabold text-cyan-300 truncate" title={createdMailbox.address}>
                {createdMailbox.address}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCopy}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1 transition-colors shadow-sm"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => setShowQr(!showQr)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700"
                  title="Show QR Code"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                <button
                  onClick={onSuccessNavigateInbox}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 flex items-center gap-1 transition-colors"
                >
                  <span>Go to Inbox</span>
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                </button>
              </div>
            </div>

            {/* QR Code Quick Display */}
            {showQr && (
              <div className="mt-4 p-4 rounded-xl bg-white text-slate-950 flex flex-col items-center justify-center max-w-xs mx-auto text-center shadow-lg">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                    createdMailbox.address
                  )}`}
                  alt="Mailbox QR Code"
                  className="w-40 h-40 rounded-lg shadow-md mb-2"
                />
                <div className="font-mono text-[11px] font-bold break-all">{createdMailbox.address}</div>
                <div className="text-[10px] text-slate-600 mt-0.5">Scan to send verification emails or copy address directly</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <Zap className="w-5 h-5 text-cyan-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Live MX DNS Delivery</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Real active mail exchanges allow external services (Google, Discord, Telegram, Instagram) to deliver OTPs instantly.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <Shield className="w-5 h-5 text-purple-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Strict Ownership</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Once you claim an email address, no other user can access it. Your inbox stays exclusively yours.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <Sparkles className="w-5 h-5 text-emerald-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Aesthetic OTP Extraction</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            High-precision algorithmic OTP extractor detects genuine verification codes and action links with 1-click execution.
          </p>
        </div>
      </div>
    </div>
  );
};
