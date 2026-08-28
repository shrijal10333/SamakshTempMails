import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  Globe,
  Key,
  Lock,
  Mail,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useState } from 'react';

interface RestoreEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestore: (address: string, accessKey?: string) => Promise<boolean>;
}

export const RestoreEmailModal: React.FC<RestoreEmailModalProps> = ({
  isOpen,
  onClose,
  onRestore,
}) => {
  const [address, setAddress] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim() || !address.includes('@')) {
      setError('Please enter a valid email address (e.g. samaksh@samakshtempmail.cyou)');
      return;
    }

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const ok = await onRestore(address.trim(), accessKey.trim() || undefined);
      if (ok) {
        setSuccess(`Email ${address} claimed and restored successfully!`);
        setTimeout(() => {
          onClose();
          setAddress('');
          setAccessKey('');
          setSuccess(null);
        }, 1200);
      }
    } catch (err: any) {
      console.error('Restore error:', err);
      setError(err?.message || 'Failed to restore or transfer this email address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl shadow-cyan-500/10 relative overflow-hidden">
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-1.5">
              <span>Add / Restore Existing Email</span>
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            </h3>
            <p className="text-xs text-slate-400">
              Transfer or re-claim a temporary mailbox onto this device.
            </p>
          </div>
        </div>

        {/* Transfer Rule Notice Box */}
        <div className="mb-4 p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-cyan-300 font-semibold">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>Transfer & Ownership Rule (सुरक्षित ट्रांसफर)</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Agar yeh email kisi doosre device ya account par active hai, toh transfer karne ke liye pehle wahan se <strong>Delete / Release</strong> karein, phir yahan Add karein.
          </p>
          <div className="text-[10px] text-slate-400">
            💡 Or enter the Secret Transfer Key if you have one.
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. myusername@samakshtempmail.cyou"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">
                Secret Transfer Key / Access Key <span className="text-slate-500 font-normal">(Optional)</span>
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                placeholder="e.g. KEY-XXXX-XXXX-XXXX"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              />
            </div>
            <div className="text-[10px] text-slate-500 mt-1">
              If the email was released/deleted on the other account, you do not even need a key.
            </div>
          </div>

          {/* Alerts */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="leading-tight">{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Restoring...</span>
                </>
              ) : (
                <>
                  <span>Add & Claim Mailbox</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
