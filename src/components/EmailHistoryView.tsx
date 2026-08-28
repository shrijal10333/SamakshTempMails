import {
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  History,
  Key,
  Mail,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { MailboxInfo, MailboxRecord } from '../types.js';

interface EmailHistoryViewProps {
  history: MailboxRecord[];
  currentMailbox?: MailboxInfo | null;
  onSelectMailbox: (mailbox: MailboxRecord) => void;
  onDeleteRecord: (id: string, address?: string) => void;
  onClearAllHistory: () => void;
}

export const EmailHistoryView: React.FC<EmailHistoryViewProps> = ({
  history,
  currentMailbox,
  onSelectMailbox,
  onDeleteRecord,
  onClearAllHistory,
}) => {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const filtered = history.filter(
    (h) => h.address.toLowerCase().includes(search.toLowerCase()) || h.domain.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = (address: string, id: string) => {
    navigator.clipboard.writeText(address);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyKey = (key: string, id: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `samaksh_tempmail_history_${new Date().toISOString().split('T')[0]}.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <span>Email History & Saved Mailboxes</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Complete persistent history of all past and active disposable mailboxes claimed by you.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {history.length > 0 && (
            <>
              {showConfirmClear ? (
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-rose-500/10 border border-rose-500/30">
                  <span className="text-[11px] text-rose-300 px-2 font-medium">Clear all?</span>
                  <button
                    onClick={() => {
                      onClearAllHistory();
                      setShowConfirmClear(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-[11px] font-bold hover:bg-rose-600 transition-colors"
                  >
                    Yes, Clear
                  </button>
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-xs font-semibold border border-slate-700/80 flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear History</span>
                </button>
              )}
            </>
          )}

          <button
            onClick={handleExportJson}
            disabled={history.length === 0}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export ({history.length})</span>
          </button>
        </div>
      </div>

      {/* Search and Stats bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search past emails or domain names..."
            className="w-full pl-9 pr-3 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
          />
        </div>
        <div className="text-xs text-slate-400 self-end sm:self-center font-medium">
          Showing <span className="text-white font-bold">{filtered.length}</span> of {history.length} mailboxes
        </div>
      </div>

      {/* Table / List */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        {filtered.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <History className="w-12 h-12 text-slate-700 mb-3" />
            <h3 className="text-sm font-bold text-slate-300">No mailbox history found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Any new disposable email address you generate will automatically be recorded here so you never lose an inbox.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filtered.map((item) => {
              const isActive = currentMailbox?.address.toLowerCase() === item.address.toLowerCase();

              return (
                <div
                  key={item.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    isActive ? 'bg-cyan-500/10 border-l-4 border-cyan-400' : 'hover:bg-slate-800/30'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs sm:text-sm font-bold text-white truncate">
                        {item.address}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] text-cyan-300 font-mono border border-slate-700">
                        {item.domain}
                      </span>
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-[10px] text-cyan-300 font-bold border border-cyan-500/40 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-cyan-400" />
                          <span>Active Now</span>
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>Created: {new Date(item.createdAt).toLocaleString()}</span>
                      </span>
                      {item.transferKey ? (
                        <button
                          onClick={() => handleCopyKey(item.transferKey!, item.id + '_key')}
                          className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-mono text-[10px] border border-amber-500/20 transition-colors"
                          title="Copy Secret Transfer Key"
                        >
                          <Key className="w-3 h-3 text-amber-400" />
                          <span>{copiedKeyId === item.id + '_key' ? 'Copied Key!' : `Key: ${item.transferKey}`}</span>
                        </button>
                      ) : (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3" />
                          <span>Exclusive to you</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => handleCopy(item.address, item.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 transition-colors border border-slate-700"
                      title="Copy address"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {!isActive && (
                      <button
                        onClick={() => onSelectMailbox(item)}
                        className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-semibold border border-cyan-500/30 transition-colors"
                      >
                        Switch to Inbox
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteRecord(item.id, item.address)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete & Release for Transfer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

