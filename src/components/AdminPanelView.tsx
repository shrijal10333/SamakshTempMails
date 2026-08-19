import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  updateDoc,
} from 'firebase/firestore';
import {
  Activity,
  AlertCircle,
  Check,
  Coins,
  Cpu,
  Database,
  Globe,
  HardDrive,
  KeyRound,
  Mail,
  RefreshCw,
  Search,
  Server,
  Shield,
  Trash2,
  Users,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { db } from '../lib/firebase.js';
import { AdminStats, ProviderHealth, UserProfile } from '../types.js';

interface AdminPanelViewProps {
  adminStats: AdminStats | null;
  onRefreshStats: () => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({ adminStats, onRefreshStats }) => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchUser, setSearchUser] = useState('');
  const [adjustAmount, setAdjustAmount] = useState<number>(100);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const q = query(collection(db, 'users'), limit(50));
      const snap = await getDocs(q);
      const list: UserProfile[] = [];
      snap.forEach((d) => list.push(d.data() as UserProfile));
      setUsers(list);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAdjustCoins = async (targetUser: UserProfile, delta: number) => {
    try {
      const newCoins = Math.max(0, (targetUser.coins || 0) + delta);
      await updateDoc(doc(db, 'users', targetUser.id), {
        coins: newCoins,
        updatedAt: new Date().toISOString(),
      });
      setActionMsg(`Adjusted ${targetUser.username}'s balance by ${delta > 0 ? '+' : ''}${delta} 🪙`);
      fetchUsers();
      setTimeout(() => setActionMsg(null), 3000);
    } catch (err: any) {
      setActionMsg(`Failed to adjust coins: ${err.message}`);
    }
  };

  const handleToggleStatus = async (targetUser: UserProfile) => {
    try {
      const nextStatus = targetUser.status === 'suspended' ? 'active' : 'suspended';
      await updateDoc(doc(db, 'users', targetUser.id), {
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      });
      setActionMsg(`User status set to ${nextStatus}`);
      fetchUsers();
      setTimeout(() => setActionMsg(null), 3000);
    } catch (err: any) {
      setActionMsg(`Failed to update status: ${err.message}`);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.username.toLowerCase().includes(searchUser.toLowerCase()) ||
      (u.displayName || '').toLowerCase().includes(searchUser.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span>Admin Telemetry & User Command Console</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time multi-node cluster diagnostics, user moderation, coin adjustments, and provider health.
          </p>
        </div>

        <button
          onClick={onRefreshStats}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors self-start shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {actionMsg && (
        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Telemetry Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold">
            <span>Provider Health</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400 mt-1">
            {adminStats?.provider?.online ? '100% ONLINE' : 'OPERATIONAL'}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
            {adminStats?.provider?.latencyMs ? `${adminStats.provider.latencyMs}ms Latency` : 'Failover Ready'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold">
            <span>Total Requests</span>
            <Server className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-white mt-1 font-mono">
            {adminStats?.totalRequests || 0}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Active Rate Limit: Safe
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold">
            <span>Registered Users</span>
            <Users className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-xl font-black text-purple-300 mt-1 font-mono">
            {users.length}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            In Firestore Database
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold">
            <span>Memory Usage</span>
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-300 mt-1 font-mono">
            {adminStats?.memoryUsageMb || 34} MB
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Node.js Runtime
          </div>
        </div>
      </div>

      {/* Provider Pool Status Card */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyan-400" />
          <span>Active Provider Domains ({adminStats?.provider?.domains?.length || 0})</span>
        </h3>
        <div className="flex flex-wrap gap-2">
          {adminStats?.provider?.domains?.map((dom) => (
            <span
              key={dom}
              className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300"
            >
              @{dom}
            </span>
          )) || <span className="text-xs text-slate-500">Loading domains...</span>}
        </div>
      </div>

      {/* User Management & Balance Auditor */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/60">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>User Accounts & Moderation ({users.length})</span>
            </h3>
            <p className="text-[11px] text-slate-400">Search users, audit coin balances, and adjust permissions.</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              placeholder="Search user email or name..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No users found.</div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/20"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs sm:text-sm text-white">
                      {user.displayName || user.username}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">({user.email})</span>
                    <span
                      className={`px-2 py-0.2 rounded-full text-[9px] font-extrabold uppercase ${
                        user.status === 'suspended'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {user.status || 'ACTIVE'}
                    </span>
                    {user.role === 'admin' && (
                      <span className="px-2 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 text-[9px] font-extrabold border border-cyan-500/30">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-3">
                    <span>Balance: <strong className="text-amber-300 font-mono">{user.coins || 0} 🪙</strong></span>
                    <span>•</span>
                    <span>Level {user.level || 1}</span>
                    <span>•</span>
                    <span>{user.dailyStreak || 0}d streak</span>
                  </div>
                </div>

                {/* Coin adjustment action buttons */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleAdjustCoins(user, 100)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold border border-emerald-500/30 transition-colors"
                    title="Add 100 Coins"
                  >
                    +100 🪙
                  </button>
                  <button
                    onClick={() => handleAdjustCoins(user, -50)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/30 transition-colors"
                    title="Deduct 50 Coins"
                  >
                    -50 🪙
                  </button>
                  <button
                    onClick={() => handleToggleStatus(user)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      user.status === 'suspended'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    {user.status === 'suspended' ? 'Unban' : 'Suspend'}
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
