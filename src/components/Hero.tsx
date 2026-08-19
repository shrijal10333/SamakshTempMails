import { CheckCircle2, Lock, ShieldCheck, Zap } from 'lucide-react';
import React from 'react';

export const Hero: React.FC = () => {
  return (
    <section className="relative pt-6 pb-4 text-center">
      {/* Glow Orbs Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-gradient-to-tr from-cyan-500/10 via-sky-500/10 to-indigo-500/10 blur-3xl pointer-events-none rounded-full" />

      <div className="relative max-w-3xl mx-auto px-4">
        {/* Security badge pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-cyan-500/30 text-cyan-400 text-xs font-medium mb-4 shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>Real-time disposable inbox • 100% Free • No registration</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Your Temporary Email.{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400 bg-clip-text text-transparent">
            Instant. Private. Simple.
          </span>
        </h1>

        <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Generate a disposable email address and receive emails instantly without creating an account.
          Protect your real identity, bypass spam, and auto-detect OTP verification codes in seconds.
        </p>

        {/* Quick Highlights */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 bg-slate-900/50 px-2.5 py-1 rounded-md border border-slate-800/80">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            Instant Live Delivery
          </span>
          <span className="flex items-center gap-1.5 bg-slate-900/50 px-2.5 py-1 rounded-md border border-slate-800/80">
            <Lock className="w-3.5 h-3.5 text-sky-400" />
            Automatic OTP Extractor
          </span>
          <span className="flex items-center gap-1.5 bg-slate-900/50 px-2.5 py-1 rounded-md border border-slate-800/80">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            HTML Sandbox Sanitization
          </span>
        </div>
      </div>
    </section>
  );
};
