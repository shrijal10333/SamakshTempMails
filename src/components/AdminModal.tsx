import { Activity, AlertTriangle, CheckCircle, Database, KeyRound, Lock, RefreshCw, Server, Shield, X, Zap } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { AdminStats } from '../types.js';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [secret, setSecret] = useState('samaksh-tempmail-secret-2025');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const fetchStats = async (keyToUse: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getAdminStats(keyToUse);
      setStats(data);
      setIsAuthenticated(true);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed');
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && secret) {
      fetchStats(secret);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (secret.trim()) {
      fetchStats(secret.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col glass-panel rounded-2xl border border-slate-700/90 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white flex items-center gap-2">
                <span>System Health & Admin Telemetry</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  SECURE
                </span>
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Secret Auth Box */}
          {!isAuthenticated ? (
            <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-cyan-400">
                <Lock className="w-4 h-4" />
                <span>Enter Admin Secret Key</span>
              </div>
              <p className="text-xs text-slate-400">
                Access protected server metrics, provider latency, rate limiting statistics, and active mailbox telemetry.
              </p>
              <div>
                <input
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter ADMIN_SECRET..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>
              {error && (
                <div className="text-xs text-rose-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors"
              >
                {isLoading ? 'Verifying...' : 'Unlock Admin Telemetry'}
              </button>
            </form>
          ) : stats ? (
            <>
              {/* Top Controls */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Uptime: <strong className="text-slate-200 font-mono">{Math.floor(stats.provider.uptimeSeconds / 60)} min</strong>
                </span>
                <button
                  onClick={() => fetchStats(secret)}
                  disabled={isLoading}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh Metrics</span>
                </button>
              </div>

              {/* Metric Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">Active Mailboxes</span>
                  <div className="font-mono text-xl font-bold text-cyan-400">
                    {stats.activeSessions}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">Total Created</span>
                  <div className="font-mono text-xl font-bold text-sky-400">
                    {stats.provider.totalMailboxesCreated}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">OTPs Extracted</span>
                  <div className="font-mono text-xl font-bold text-emerald-400">
                    {stats.provider.totalOtpsExtracted}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">Provider Latency</span>
                  <div className="font-mono text-xl font-bold text-amber-400">
                    {stats.provider.latencyMs}ms
                  </div>
                </div>
              </div>

              {/* Provider & Rate Limit details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-slate-200">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>Provider Health & Domains</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Provider Name:</span>
                    <span className="text-white font-medium">{stats.provider.name}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Status:</span>
                    <span className="text-emerald-400 font-semibold">Online & Connected</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Active Domains ({stats.provider.availableDomainsCount}):</span>
                    <span className="text-slate-300 font-mono text-[11px] truncate max-w-[150px]">
                      {stats.provider.domains.join(', ')}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Memory Heap:</span>
                    <span className="text-slate-200 font-mono">{stats.memoryUsageMb} MB</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-slate-200">
                    <Shield className="w-4 h-4 text-sky-400" />
                    <span>Rate Limiter & Abuse Filter</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Total API Requests:</span>
                    <span className="text-white font-mono">{stats.totalRequests}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Rate Limit Triggers:</span>
                    <span className="text-amber-400 font-mono">{stats.rateLimitHits}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Tracked Client IPs:</span>
                    <span className="text-slate-200 font-mono">{stats.rateLimitsSummary.ipCount}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Blocked IP Cooldowns:</span>
                    <span className="text-slate-200 font-mono">{stats.rateLimitsSummary.blockedIps}</span>
                  </div>
                </div>
              </div>

              {/* Recent Active Mailboxes List */}
              {stats.recentMailboxes && stats.recentMailboxes.length > 0 && (
                <div className="rounded-xl border border-slate-800 overflow-hidden text-xs">
                  <div className="p-3 bg-slate-900 font-bold text-slate-300 border-b border-slate-800 flex items-center justify-between">
                    <span>Recent Mailbox Sessions</span>
                    <span className="text-[11px] text-slate-400 font-normal">Last 20 active</span>
                  </div>
                  <div className="divide-y divide-slate-800/60 max-h-48 overflow-y-auto">
                    {stats.recentMailboxes.map((m) => (
                      <div key={m.id} className="p-2.5 px-3 flex items-center justify-between bg-slate-950/60 font-mono text-[11px]">
                        <span className="text-cyan-300 truncate max-w-xs">{m.address}</span>
                        <div className="flex items-center gap-3 text-slate-400">
                          <span>{m.messageCount} msgs</span>
                          <span>{new Date(m.lastActive).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
