import {
  Bell,
  Coins,
  Gift,
  HelpCircle,
  History,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  PlusCircle,
  Settings,
  Shield,
  ShoppingBag,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import React from 'react';
import { useAuth } from '../context/AuthContext.js';
import { DashboardTab } from '../types.js';

interface SidebarProps {
  currentTab?: DashboardTab;
  activeTab?: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  isOpenMobile?: boolean;
  isMobileOpen?: boolean;
  onCloseMobile: () => void;
  unreadCount?: number;
  unreadNotificationsCount?: number;
  onOpenAuthModal?: (mode: 'login' | 'register') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab: cTab,
  activeTab: aTab,
  onSelectTab,
  isOpenMobile: ioMob,
  isMobileOpen: imOpen,
  onCloseMobile,
  unreadCount = 0,
  unreadNotificationsCount = 0,
  onOpenAuthModal,
}) => {
  const currentTab = aTab || cTab || 'overview';
  const isOpenMobile = imOpen ?? ioMob ?? false;
  const { currentUser, userProfile, isAdmin, logout } = useAuth();

  const navItems: Array<{
    id: DashboardTab;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeColor?: string;
    adminOnly?: boolean;
  }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'my-emails', label: 'My Emails', icon: <Mail className="w-4 h-4" /> },
    {
      id: 'inbox',
      label: 'Inbox',
      icon: <Inbox className="w-4 h-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
      badgeColor: 'bg-cyan-500 text-slate-950',
    },
    { id: 'create-email', label: 'Create Email', icon: <PlusCircle className="w-4 h-4" /> },
    { id: 'history', label: 'Email History', icon: <History className="w-4 h-4" /> },
    {
      id: 'economy',
      label: 'Economy & Wallet',
      icon: <Coins className="w-4 h-4" />,
      badge: userProfile ? `🪙 ${userProfile.coins}` : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    },
    {
      id: 'rewards',
      label: 'Daily Rewards',
      icon: <Gift className="w-4 h-4" />,
      badge: userProfile && userProfile.lastClaimDate !== new Date().toISOString().split('T')[0] ? 'Claim' : undefined,
      badgeColor: 'bg-emerald-500 text-slate-950 animate-pulse font-bold',
    },
    { id: 'shop', label: 'Coin Shop', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'achievements', label: 'Achievements', icon: <Trophy className="w-4 h-4" /> },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Users className="w-4 h-4" /> },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
      badgeColor: 'bg-purple-500 text-white',
    },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'help', label: 'Help & FAQ', icon: <HelpCircle className="w-4 h-4" /> },
    {
      id: 'admin',
      label: 'Admin Console',
      icon: <Shield className="w-4 h-4 text-cyan-400" />,
      adminOnly: true,
      badge: 'PRO',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40',
    },
  ];

  const handleNavClick = (tab: DashboardTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-950/95 border-r border-slate-800/80 backdrop-blur-xl flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-white tracking-tight leading-tight">
                Samaksh <span className="text-cyan-400">TempMail</span>
              </div>
              <div className="text-[10px] text-slate-400 font-medium">Dashboard Suite</div>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Mini Card */}
        {currentUser && userProfile && (
          <div className="p-3 mx-3 my-3 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/30 to-purple-500/30 border border-cyan-500/40 flex items-center justify-center font-bold text-xs text-cyan-300 shrink-0">
                {userProfile.displayName ? userProfile.displayName.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate leading-tight">
                  {userProfile.displayName || userProfile.username}
                </div>
                <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <span className="text-cyan-400 font-semibold">Lvl {userProfile.level || 1}</span>
                  <span>•</span>
                  <span className="text-amber-300 font-mono">🪙 {userProfile.coins || 0}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation List */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            if (item.adminOnly && !isAdmin) return null;

            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/10 border border-cyan-500/40 text-white font-bold shadow-sm shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-cyan-400' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                      item.badgeColor || 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-slate-800/80 shrink-0 space-y-2">
          {currentUser ? (
            <button
              onClick={() => logout()}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          ) : (
            <div className="text-[11px] text-slate-400 text-center py-1">
              Guest Session Active
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
