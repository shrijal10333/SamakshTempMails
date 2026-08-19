import { Check, Info, KeyRound, Mail, X } from 'lucide-react';
import React, { useEffect } from 'react';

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
 * Web Audio API synthesizer for clean, subtle incoming email notification bell.
 */
export function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.15);
    osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.35); // D6

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.2);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.5);
  } catch (e) {
    // Audio may be blocked before first user gesture
  }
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
