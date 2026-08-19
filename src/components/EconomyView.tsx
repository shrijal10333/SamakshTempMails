import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Coins,
  CreditCard,
  Gift,
  HelpCircle,
  History,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { DashboardTab, TransactionRecord } from '../types.js';

interface EconomyViewProps {
  transactions: TransactionRecord[];
  onSelectTab: (tab: DashboardTab) => void;
}

export const EconomyView: React.FC<EconomyViewProps> = ({ transactions, onSelectTab }) => {
  const { userProfile } = useAuth();
  const [filterType, setFilterType] = useState<'ALL' | 'EARN' | 'SPEND' | 'DAILY_REWARD'>('ALL');

  const filteredTx = transactions.filter((tx) => {
    if (filterType === 'ALL') return true;
    if (filterType === 'EARN') return tx.amount > 0;
    if (filterType === 'SPEND') return tx.amount < 0;
    if (filterType === 'DAILY_REWARD') return tx.type === 'DAILY_REWARD';
    return true;
  });

  const totalSpent = transactions.filter((t) => t.amount < 0).reduce((acc, t) => acc + Math.abs(t.amount), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-400" />
            <span>Economy & Coin Wallet</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Your centralized balance, transaction history, and currency ledger for Samaksh Coins.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectTab('shop')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Visit Coin Shop</span>
          </button>
          <button
            onClick={() => onSelectTab('rewards')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Gift className="w-4 h-4 text-emerald-400" />
            <span>Claim Rewards</span>
          </button>
        </div>
      </div>

      {/* Wallet Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Active Balance */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Available Balance
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-extrabold text-sm">
              🪙
            </div>
          </div>
          <div className="my-3">
            <div className="text-3xl font-black text-white font-mono flex items-center gap-1.5">
              <span>{userProfile?.coins || 0}</span>
              <span className="text-amber-400 text-lg">Coins</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Ready to spend on shop cosmetics & perks
            </div>
          </div>
        </div>

        {/* Lifetime Earned */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Lifetime Earned
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-3xl font-black text-emerald-400 font-mono">
              +{userProfile?.lifetimeCoins || 0}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Accumulated across all sessions
            </div>
          </div>
        </div>

        {/* Total Spent */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Spent in Shop
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-3xl font-black text-purple-300 font-mono">
              {totalSpent} 🪙
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Invested in cosmetic titles and badges
            </div>
          </div>
        </div>
      </div>

      {/* How to Earn Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Ways to Earn Samaksh Coins</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="font-bold text-amber-300 flex items-center gap-1">
              <span>🎁 Daily Claim</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Earn +25 to +200 🪙 every single day with consecutive streaks.
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="font-bold text-cyan-300 flex items-center gap-1">
              <span>📧 Generate Mails</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Earn +5 🪙 and +15 XP for every new mailbox provisioned.
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="font-bold text-purple-300 flex items-center gap-1">
              <span>⚡ OTP Extractions</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Earn +10 🪙 each time a verification OTP code is extracted.
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="font-bold text-emerald-300 flex items-center gap-1">
              <span>🏆 Achievements</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Earn huge payouts from 50 to 1,200 🪙 by completing milestone badges.
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Full Transaction Ledger ({transactions.length})</h3>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {(['ALL', 'EARN', 'SPEND', 'DAILY_REWARD'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  filterType === type ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {type === 'ALL' && 'All'}
                {type === 'EARN' && 'Earned (+)'}
                {type === 'SPEND' && 'Spent (-)'}
                {type === 'DAILY_REWARD' && 'Rewards'}
              </button>
            ))}
          </div>
        </div>

        {filteredTx.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-xs">
            No transactions match the selected filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filteredTx.map((tx) => {
              const isPositive = tx.amount >= 0;
              return (
                <div
                  key={tx.id}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isPositive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {isPositive ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{tx.reason}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{new Date(tx.createdAt).toLocaleString()}</span>
                        {tx.balanceAfter !== undefined && (
                          <>
                            <span>•</span>
                            <span>Balance After: <strong className="text-slate-200">{tx.balanceAfter} 🪙</strong></span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-sm font-extrabold ${
                        isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isPositive ? `+${tx.amount}` : tx.amount} 🪙
                    </div>
                    <span className="text-[9px] uppercase font-bold text-slate-500">
                      {tx.type}
                    </span>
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
