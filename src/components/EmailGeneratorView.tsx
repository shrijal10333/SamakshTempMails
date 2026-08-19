import {
  ArrowRight,
  Check,
  Copy,
  Globe,
  Mail,
  Plus,
  QrCode,
  RefreshCw,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { MailboxInfo } from '../types.js';

interface EmailGeneratorViewProps {
  domains: string[];
  isLoadingDomains: boolean;
  isCreating?: boolean;
  onGenerate: (customUsername?: string, domain?: string) => Promise<MailboxInfo | null>;
  onSuccessNavigateInbox?: () => void;
  onReloadDomains?: () => void;
}

export const EmailGeneratorView: React.FC<EmailGeneratorViewProps> = ({
  domains,
  isLoadingDomains,
  isCreating = false,
  onGenerate,
  onSuccessNavigateInbox,
  onReloadDomains,
}) => {
  const { userProfile, awardXpAndCoins } = useAuth();
  const [customUsername, setCustomUsername] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>(domains[0] || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [createdMailbox, setCreatedMailbox] = useState<MailboxInfo | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // Random word generators for quick alias inspiration
  const randomPrefixes = ['nexus', 'matrix', 'cyber', 'phantom', 'shield', 'stealth', 'shadow', 'vault', 'crypto', 'zero'];
  const handleRandomize = () => {
    const p = randomPrefixes[Math.floor(Math.random() * randomPrefixes.length)];
    const randNum = Math.floor(1000 + Math.random() * 9000);
    setCustomUsername(`${p}${randNum}`);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const activeDomain = selectedDomain || domains[0];
      const mailbox = await onGenerate(customUsername.trim() || undefined, activeDomain);
      if (mailbox) {
        setCreatedMailbox(mailbox);
        // Award XP for mailbox creation
        awardXpAndCoins(15, 5, '📧 Generated new disposable mailbox');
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

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span>Generate Disposable Email</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Instantly provision a high-speed temporary email address with real-time OTP detection.
        </p>
      </div>

      {/* Generator Form Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <form onSubmit={handleCreate} className="space-y-5">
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
                Letters and numbers only. Leave blank for auto-generation.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Domain Provider
              </label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <select
                  value={selectedDomain || (domains.length > 0 ? domains[0] : '')}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 font-mono"
                >
                  {domains.map((dom) => (
                    <option key={dom} value={dom}>
                      @{dom}
                    </option>
                  ))}
                  {domains.length === 0 && <option value="">Loading domains...</option>}
                </select>
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                {domains.length} healthy nodes online in the pool.
              </div>
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Provisioning Mailbox...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Disposable Mailbox (+15 XP)</span>
              </>
            )}
          </button>
        </form>

        {/* Success Card if created */}
        {createdMailbox && (
          <div className="mt-6 p-5 rounded-2xl bg-slate-950/80 border border-cyan-500/40 animate-in fade-in duration-300">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-2">
              <Check className="w-4 h-4" />
              <span>Mailbox Created & Activated Successfully!</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-900 rounded-xl border border-slate-800">
              <div className="font-mono text-sm sm:text-base font-extrabold text-white truncate" title={createdMailbox.address}>
                {createdMailbox.address}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition-colors"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => setShowQr(!showQr)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                  title="Show QR Code"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                <button
                  onClick={onSuccessNavigateInbox}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 flex items-center gap-1 transition-colors"
                >
                  <span>Go to Inbox</span>
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                </button>
              </div>
            </div>

            {/* QR Code Quick Display */}
            {showQr && (
              <div className="mt-4 p-4 rounded-xl bg-white text-slate-950 flex flex-col items-center justify-center max-w-xs mx-auto text-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                    createdMailbox.address
                  )}`}
                  alt="Mailbox QR Code"
                  className="w-40 h-40 rounded-lg shadow-md mb-2"
                />
                <div className="font-mono text-[11px] font-bold break-all">{createdMailbox.address}</div>
                <div className="text-[10px] text-slate-600 mt-0.5">Scan to send emails or copy address directly</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <Zap className="w-5 h-5 text-cyan-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Instant Activation</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Zero DNS waiting. Inboxes start receiving emails and confirmation codes in under 1 second.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <Shield className="w-5 h-5 text-purple-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Zero Tracking</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Protect your real identity from marketing spammers, trackers, and data breaches.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <Sparkles className="w-5 h-5 text-amber-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Earn Samaksh Coins</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Level up your account rank and unlock exclusive cosmetic badges and titles in the shop.
          </p>
        </div>
      </div>
    </div>
  );
};
