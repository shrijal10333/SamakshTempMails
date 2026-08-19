import {
  Bell,
  Coins,
  Copy,
  Flame,
  Gift,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  Mail,
  Menu,
  Shield,
  ShoppingBag,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { calculateLevel } from '../lib/constants.js';
import { DashboardTab, MailboxInfo, NotificationItem } from '../types.js';
import { ANIME_WALLPAPERS, AnimeWallpaperId } from './AnimeBackground.js';

interface NavbarProps {
  currentMailbox: MailboxInfo | null;
  unreadNotifications: NotificationItem[];
  currentWallpaper: AnimeWallpaperId;
  onSelectWallpaper: (w: AnimeWallpaperId) => void;
  showPetals: boolean;
  onTogglePetals: () => void;
  onOpenMobileMenu: () => void;
  onSelectTab: (tab: DashboardTab) => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onNotificationClick: (item: NotificationItem) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMailbox,
  unreadNotifications,
  currentWallpaper,
  onSelectWallpaper,
  showPetals,
  onTogglePetals,
  onOpenMobileMenu,
  onSelectTab,
  onOpenAuthModal,
  onNotificationClick,
}) => {
  const { currentUser, userProfile, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showWallpaperMenu, setShowWallpaperMenu] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const levelInfo = calculateLevel(userProfile?.xp || 0);

  const handleCopyEmail = () => {
    if (!currentMailbox?.address) return;
    navigator.clipboard.writeText(currentMailbox.address);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <header className="h-16 px-4 sm:px-6 bg-slate-950/80 border-b border-slate-800/80 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between gap-3">
      {/* Left: Mobile menu toggle + Brand (on mobile) or active mailbox pill */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Active email chip on desktop */}
        {currentMailbox && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs shadow-inner">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400">Current:</span>
            <span className="font-mono font-bold text-white truncate max-w-[200px] md:max-w-[280px]">
              {currentMailbox.address}
            </span>
            <button
              onClick={handleCopyEmail}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold ml-1 transition-colors"
            >
              {copiedEmail ? 'Copied ✓' : 'Copy'}
            </button>
          </div>
        )}
      </div>

      {/* Right: Anime Wallpaper Switcher, Coins, Streak, Notifications, Profile */}
      <div className="flex items-center gap-2.5">
        {/* Anime Wallpaper Picker Trigger */}
        <div className="relative">
          <button
            onClick={() => {
              setShowWallpaperMenu(!showWallpaperMenu);
              setShowNotifications(false);
              setShowUserDropdown(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-xs font-semibold transition-all shadow-sm"
            title="Aesthetic Anime Themes"
          >
            <span>🌸</span>
            <span className="hidden md:inline">Anime Theme</span>
          </button>

          {showWallpaperMenu && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 backdrop-blur-xl">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <span>🌸</span> Aesthetic Anime Wallpapers
                </span>
              </div>

              <div className="space-y-1.5">
                {ANIME_WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    onClick={() => {
                      onSelectWallpaper(wp.id);
                      setShowWallpaperMenu(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-all ${
                      currentWallpaper === wp.id
                        ? 'bg-purple-500/20 border border-purple-500/50 text-white font-bold'
                        : 'bg-slate-950/60 hover:bg-slate-950 text-slate-300 border border-transparent'
                    }`}
                  >
                    <div>
                      <div>{wp.name}</div>
                      <div className="text-[10px] text-slate-400">{wp.category}</div>
                    </div>
                    {currentWallpaper === wp.id && (
                      <span className="text-[11px] text-purple-300 font-bold">Active ✓</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Sakura Petals:</span>
                <button
                  onClick={onTogglePetals}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors ${
                    showPetals ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {showPetals ? '🌸 Enabled' : 'Off'}
                </button>
              </div>
            </div>
          )}
        </div>

        {currentUser && userProfile ? (
          <>
            {/* Coins Balance Pill */}
            <button
              onClick={() => onSelectTab('economy')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs transition-all shadow-sm"
              title="Your Samaksh Coins"
            >
              <span>🪙</span>
              <span className="font-mono">{userProfile.coins || 0}</span>
            </button>

            {/* Streak Pill */}
            <button
              onClick={() => onSelectTab('rewards')}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-300 font-bold text-xs transition-all"
              title="Daily Claim Streak"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>{userProfile.dailyStreak || 0}d</span>
            </button>

            {/* Notifications Popover Trigger */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowWallpaperMenu(false);
                }}
                className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-slate-950 animate-pulse" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <span className="text-xs font-bold text-white">Recent Notifications</span>
                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        onSelectTab('notifications');
                      }}
                      className="text-[11px] text-cyan-400 hover:underline font-semibold"
                    >
                      View All
                    </button>
                  </div>

                  {unreadNotifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      No unread notifications
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-64 overflow-y-auto custom-scrollbar">
                      {unreadNotifications.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setShowNotifications(false);
                            onNotificationClick(item);
                          }}
                          className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 cursor-pointer text-xs transition-colors"
                        >
                          <div className="font-bold text-white truncate">{item.title}</div>
                          <div className="text-slate-400 text-[11px] line-clamp-1 mt-0.5">{item.message}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowUserDropdown(!showUserDropdown);
                  setShowWallpaperMenu(false);
                }}
                className="flex items-center gap-2 p-1 pr-2 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white shadow-md">
                  {userProfile.displayName?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-bold text-white leading-tight">
                    {userProfile.displayName || userProfile.username}
                  </div>
                  <div className="text-[10px] text-cyan-400 font-semibold">
                    Lvl {levelInfo.level}
                  </div>
                </div>
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 text-xs">
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onSelectTab('profile');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <User className="w-4 h-4 text-cyan-400" />
                    <span>My Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onSelectTab('economy');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <Coins className="w-4 h-4 text-amber-400" />
                    <span>Wallet & Coins</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onSelectTab('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <Shield className="w-4 h-4 text-purple-400" />
                    <span>Settings</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Guest Buttons */
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAuthModal('login')}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => onOpenAuthModal('register')}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-cyan-500/20 transition-all"
            >
              Sign Up (+100 🪙)
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
