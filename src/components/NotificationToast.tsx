import { Check, Info, KeyRound, Mail, X } from 'lucide-react';
import React from 'react';
import { playNotificationSound, SoundTheme } from '../lib/soundEngine.js';

export interface ToastMessage {
  id: string;
  type: 'email' | 'otp' | 'copy' | 'info';
  title: string;
  description?: string;
  otpCode?: string;
}

interface NotificationToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  onCopyOtp?: (otp: string) => void;
}

/**
 * Plays the chosen notification sound (defaults to crystal glass chime).
 */
export function playNotificationChime(tone?: string) {
  playNotificationSound((tone as SoundTheme) || 'crystal');
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ toasts, onDismiss, onCopyOtp }) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto p-4 rounded-xl glass-panel bg-slate-900/95 border border-cyan-500/40 shadow-2xl shadow-cyan-500/10 flex items-start gap-3 animate-in slide-in-from-bottom-5"
        >
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0 mt-0.5">
            {toast.type === 'email' ? (
              <Mail className="w-4 h-4" />
            ) : toast.type === 'otp' ? (
              <KeyRound className="w-4 h-4" />
            ) : (
              <Check className="w-4 h-4 text-emerald-400" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="font-bold text-xs text-white leading-tight">{toast.title}</div>
            {toast.description && (
              <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2 leading-relaxed">
                {toast.description}
              </p>
            )}
            {toast.otpCode && onCopyOtp && (
              <div className="mt-2 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-mono font-bold text-xs">
                  {toast.otpCode}
                </span>
                <button
                  onClick={() => onCopyOtp(toast.otpCode!)}
                  className="px-2.5 py-0.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] transition-colors"
                >
                  Copy OTP
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => onDismiss(toast.id)}
            className="p-1 rounded-md text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
