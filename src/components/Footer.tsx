import { Heart, Lock, Mail, ShieldCheck } from 'lucide-react';
import React from 'react';

interface FooterProps {
  onSelectTab: (tab: 'inbox' | 'features' | 'faq' | 'privacy') => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab, onOpenAdmin }) => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-slate-950/80 py-10 px-4 mt-16 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand & Tagline */}
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white text-sm">
              Samaksh <span className="text-cyan-400">TempMail</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Disposable temporary email & automated OTP verification system.
            </p>
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-slate-300">
          <button
            onClick={() => onSelectTab('inbox')}
            className="hover:text-cyan-400 transition-colors"
          >
            Inbox
          </button>
          <button
            onClick={() => onSelectTab('features')}
            className="hover:text-cyan-400 transition-colors"
          >
            Features
          </button>
          <button
            onClick={() => onSelectTab('faq')}
            className="hover:text-cyan-400 transition-colors"
          >
            FAQ
          </button>
          <button
            onClick={() => onSelectTab('privacy')}
            className="hover:text-cyan-400 transition-colors"
          >
            Privacy Policy
          </button>
          <button
            onClick={onOpenAdmin}
            className="hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <Lock className="w-3 h-3 text-slate-400" />
            <span>Admin</span>
          </button>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="text-center sm:text-right text-[11px] text-slate-400 space-y-1">
          <div>© {new Date().getFullYear()} Samaksh TempMail. All rights reserved.</div>
          <div className="flex items-center justify-center sm:justify-end gap-1 text-slate-400">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Zero storage • Safe DOMPurify sandbox</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
