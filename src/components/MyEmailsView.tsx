import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Inbox,
  Key,
  Lock,
  Mail,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { MailboxInfo, MailboxRecord } from '../types.js';

interface MyEmailsViewProps {
  currentMailbox?: MailboxInfo | null;
  savedMailboxes?: MailboxRecord[];
  mailboxes?: MailboxRecord[];
  activeAddress?: string;
  onSelectMailbox: (mailbox: MailboxRecord) => void;
  onCreateNew?: () => void;
  onDeleteMailbox: (mailboxId: string, address?: string) => void;
  onOpenRestoreModal?: () => void;
  onOpenInbox?: () => void;
  onOpenGenerator?: () => void;
  onOpenAuthModal?: () => void;
}

export const MyEmailsView: React.FC<MyEmailsViewProps> = ({
  currentMailbox,
  savedMailboxes: smProp,
  mailboxes: mProp,
  activeAddress,
  onSelectMailbox,
  onCreateNew,
  onDeleteMailbox,
  onOpenRestoreModal,
  onOpenInbox,
  onOpenGenerator,
  onOpenAuthModal,
}) => {
  const savedMailboxes = mProp || smProp || [];
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [confirmDeleteMb, setConfirmDeleteMb] = useState<MailboxRecord | null>(null);

  const handleGenerateClick = () => {
    if (onCreateNew) {
      onCreateNew();
    } else if (onOpenGenerator) {
      onOpenGenerator();
    }
  };

  const handleCopy = (address: string, id: string) => {
    navigator.clipboard.writeText(address);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyKey = (key: string, id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(key);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const executeDelete = () => {
    if (confirmDeleteMb) {
      onDeleteMailbox(confirmDeleteMb.id, confirmDeleteMb.address);
      setConfirmDeleteMb(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-cyan-400" />
            <span>My Temporary Mailboxes</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Switch between inboxes, copy Secret Transfer Keys, or release addresses to move them to other devices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenRestoreModal && (
            <button
              type="button"
              onClick={onOpenRestoreModal}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 hover:border-cyan-500/40"
            >
              <Key className="w-4 h-4 text-cyan-400" />
              <span>Add / Restore Email</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleGenerateClick}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Generate New Email</span>
          </button>
        </div>
      </div>

      {/* Transfer & Persistence Info Banner */}
      <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-cyan-200">Email Persistence & Device Transfer (ईमेल ट्रांसफर गाइड)</div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Aap apne banaye hue emails ko baad me bhi restore kar sakte hain. Kisi aur device par transfer karne ke liye pehle yahan se <strong>Delete / Release</strong> karein, phir doosre device par Add karein.
            </div>
          </div>
        </div>

        {onOpenRestoreModal && (
          <button
            type="button"
            onClick={onOpenRestoreModal}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-semibold text-xs border border-cyan-500/30 shrink-0 flex items-center gap-1"
          >
            <Key className="w-3.5 h-3.5" />
            <span>Restore / Add Existing</span>
          </button>
        )}
      </div>

      {/* Primary Active Mailbox Highlight Card */}
      {currentMailbox && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border-2 border-cyan-500/50 shadow-xl shadow-cyan-500/10 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                  Active Live Mailbox
                </span>
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Listening for incoming emails</span>
                </span>
              </div>
              <div className="font-mono text-lg sm:text-xl font-extrabold text-white break-all">
                {currentMailbox.address}
              </div>
              <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-3">
                <span>Domain: <strong className="text-cyan-300">{currentMailbox.domain}</strong></span>
                <span>•</span>
                <span>Created: {new Date(currentMailbox.createdAt).toLocaleTimeString()}</span>
                {currentMailbox.transferKey && (
                  <>
                    <span>•</span>
                    <button
                      onClick={(e) => handleCopyKey(currentMailbox.transferKey!, 'current_key', e)}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300 hover:text-amber-200 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20"
                      title="Copy Secret Transfer Key"
                    >
                      <Key className="w-3 h-3 text-amber-400" />
                      <span>{copiedKeyId === 'current_key' ? 'Key Copied!' : `Key: ${currentMailbox.transferKey}`}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleCopy(currentMailbox.address, 'current')}
                className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md"
              >
                {copiedId === 'current' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === 'current' ? 'Copied!' : 'Copy Address'}</span>
              </button>
              <button
                onClick={onOpenInbox}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <Inbox className="w-4 h-4 text-cyan-400" />
                <span>Open Inbox</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mailbox List */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          All Active & Saved Mailboxes ({savedMailboxes.length})
        </h3>

        {savedMailboxes.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center">
            <Mail className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <div className="text-sm font-semibold text-slate-300">No other saved mailboxes yet</div>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Every disposable address you create will be safely cataloged here for instant switching.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              {onOpenRestoreModal && (
                <button
                  type="button"
                  onClick={onOpenRestoreModal}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-semibold border border-slate-700 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Key className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Restore Existing Email</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleGenerateClick}
                className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 text-xs font-semibold border border-cyan-500/30 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Another Email</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {savedMailboxes.map((mb) => {
              const isCurrent = currentMailbox?.address === mb.address;
              const hasTransferKey = Boolean(mb.transferKey);

              return (
                <div
                  key={mb.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-slate-900 border-cyan-500/50 shadow-lg shadow-cyan-500/5'
                      : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                        {mb.domain}
                      </span>
                      {isCurrent ? (
                        <span className="text-[10px] font-extrabold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                          CURRENT
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">
                          {new Date(mb.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <div className="font-mono text-sm font-bold text-white truncate" title={mb.address}>
                      {mb.address}
                    </div>

                    {mb.transferKey && (
                      <div className="mt-2 flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[10px]">
                        <span className="text-slate-400 font-mono flex items-center gap-1">
                          <Key className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>Key: <strong className="text-amber-300">{mb.transferKey}</strong></span>
                        </span>
                        <button
                          onClick={(e) => handleCopyKey(mb.transferKey!, mb.id + '_key', e)}
                          className="px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-semibold text-[9px] transition-colors"
                        >
                          {copiedKeyId === mb.id + '_key' ? 'Copied Key!' : 'Copy Key'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleCopy(mb.address, mb.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1"
                        title="Copy address"
                      >
                        {copiedId === mb.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteMb(mb)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 text-xs flex items-center gap-1"
                        title="Delete & Release Mailbox for Transfer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="text-[10px] hidden sm:inline">Delete / Release</span>
                      </button>
                    </div>

                    {!isCurrent && (
                      <button
                        onClick={() => onSelectMailbox(mb)}
                        className="px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-semibold border border-cyan-500/30 transition-colors"
                      >
                        Switch to this Inbox
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete & Release Confirmation Modal */}
      {confirmDeleteMb && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-rose-500/40 shadow-2xl">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>

            <h3 className="text-base font-bold text-white mb-1">
              Delete & Release Mailbox Ownership?
            </h3>
            <p className="text-xs text-slate-300 mb-3">
              Deleting <strong className="font-mono text-cyan-300">{confirmDeleteMb.address}</strong> will remove it from your device and <strong className="text-white">unlock it so it can be added or transferred to another device/account</strong>.
            </p>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 mb-4">
              💡 Doosre device par is email ko use karne ke liye, ab aap wahan &quot;Add / Restore Email&quot; kar sakte hain.
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMb(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/20"
              >
                Yes, Delete & Release
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
