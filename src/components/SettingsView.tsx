import {
  AlertTriangle,
  Bell,
  Check,
  Globe,
  Lock,
  Moon,
  Palette,
  RefreshCw,
  Save,
  Shield,
  Sliders,
  Sun,
  Trash2,
  Volume2,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { UserSettings } from '../types.js';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onClearAllHistory: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onClearAllHistory,
}) => {
  const { userProfile, updateProfileData, logout } = useAuth();
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleToggle = (key: keyof UserSettings, val: any) => {
    onUpdateSettings({ [key]: val });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-cyan-400" />
          <span>Platform Settings</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure inbox polling speeds, audio chime triggers, display preferences, and privacy parameters.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>Settings saved and applied.</span>
        </div>
      )}

      {/* 1. Inbox & Polling Configuration */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-cyan-400" />
          <span>Inbox Polling & Audio</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Polling interval */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Auto-Refresh Rate
            </label>
            <select
              value={settings.autoRefreshSec}
              onChange={(e) => handleToggle('autoRefreshSec', Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value={5}>Every 5 Seconds (Ultra-Fast)</option>
              <option value={8}>Every 8 Seconds (Recommended Default)</option>
              <option value={15}>Every 15 Seconds (Low Bandwidth)</option>
              <option value={30}>Every 30 Seconds</option>
              <option value={0}>Manual Refresh Only</option>
            </select>
            <div className="text-[10px] text-slate-500 mt-1">
              Controls background synchronization with the multi-node failover pool.
            </div>
          </div>

          {/* Sound Alert Toggle */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Sound Notification Chime
            </label>
            <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-700">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-slate-200">Play chime on new email</span>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => handleToggle('soundEnabled', e.target.checked)}
                className="w-4 h-4 text-cyan-500 rounded focus:ring-cyan-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Privacy & Leaderboards */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Globe className="w-4 h-4 text-purple-400" />
          <span>Privacy & Public Rankings</span>
        </h3>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <div className="text-xs font-bold text-white">Public Leaderboard Visibility</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Allow your username, level, and coin rank to be displayed on the community leaderboard.
              </div>
            </div>
            <input
              type="checkbox"
              checked={userProfile?.isLeaderboardPublic !== false}
              onChange={(e) => updateProfileData({ isLeaderboardPublic: e.target.checked })}
              className="w-4 h-4 text-purple-500 rounded focus:ring-purple-400"
            />
          </div>
        </div>
      </div>

      {/* 3. Danger Zone */}
      <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-4">
        <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>Danger Zone</span>
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div>
            <div className="text-xs font-bold text-white">Clear Mailbox History</div>
            <div className="text-[11px] text-slate-400">
              Permanently wipe your archived mailbox ledger from the database.
            </div>
          </div>
          <button
            onClick={onClearAllHistory}
            className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-xs border border-rose-500/40 transition-colors shrink-0"
          >
            Clear History
          </button>
        </div>
      </div>
    </div>
  );
};
