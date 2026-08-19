import {
  Bell,
  CheckCheck,
  Gift,
  Inbox,
  KeyRound,
  Mail,
  Shield,
  ShoppingBag,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import React, { useState } from 'react';
import { NotificationItem } from '../types.js';

interface NotificationsCenterProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onNotificationClick: (item: NotificationItem) => void;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notifications,
  onMarkAllRead,
  onClearAll,
  onNotificationClick,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'rewards' | 'emails'>('all');

  const filtered = notifications.filter((n) => {
    if (filterType === 'unread') return !n.read;
    if (filterType === 'rewards') return n.type === 'reward' || n.type === 'achievement';
    if (filterType === 'emails') return n.type === 'email' || n.type === 'otp';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    if (type === 'otp') return <KeyRound className="w-4 h-4 text-purple-400" />;
    if (type === 'reward') return <Gift className="w-4 h-4 text-emerald-400" />;
    if (type === 'achievement') return <Trophy className="w-4 h-4 text-amber-400" />;
    if (type === 'shop') return <ShoppingBag className="w-4 h-4 text-cyan-400" />;
    return <Mail className="w-4 h-4 text-cyan-400" />;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-purple-400" />
            <span>Notifications Center</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time delivery alerts, OTP extracts, streak claims, and platform updates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Mark all read</span>
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            filterType === 'all' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilterType('unread')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            filterType === 'unread' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          onClick={() => setFilterType('rewards')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            filterType === 'rewards' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Rewards & Badges
        </button>
        <button
          onClick={() => setFilterType('emails')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            filterType === 'emails' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Mails & OTPs
        </button>
      </div>

      {/* Notifications List */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <Bell className="w-10 h-10 text-slate-600 mb-2" />
            <h3 className="text-sm font-bold text-slate-300">All caught up!</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              You have no notifications in this view.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => onNotificationClick(item)}
                className={`p-4 flex items-start gap-3.5 cursor-pointer transition-colors ${
                  !item.read
                    ? 'bg-slate-950/60 hover:bg-slate-950/90 border-l-4 border-l-cyan-400'
                    : 'hover:bg-slate-800/30'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  {getIcon(item.type)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-white truncate">{item.title}</h4>
                    <span className="text-[10px] text-slate-500 shrink-0">
                      {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">{item.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
