import { AlertTriangle, CheckCircle, Database, EyeOff, FileText, Info, Lock, Shield } from 'lucide-react';
import React from 'react';

export const PrivacySection: React.FC = () => {
  return (
    <section className="py-12 px-4 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-3">
          <Shield className="w-3.5 h-3.5" />
          <span>Privacy & Responsible Use Policy</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          Transparent Privacy & Data Retention
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto mt-2">
          Samaksh TempMail is designed for ephemeral testing and inbox privacy. Here is how we handle and protect data.
        </p>
      </div>

      {/* Important Disclaimer Notice */}
      <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-4">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200/90 leading-relaxed">
          <strong className="text-amber-300 block mb-1 text-sm font-bold">
            Important Notice: Do Not Use for Sensitive Personal Accounts
          </strong>
          Temporary email addresses are disposable and public by nature. Because addresses expire and cannot be recovered once purged, do not use temporary mailboxes for banking, legal documentation, healthcare, official government filings, or accounts holding personal or monetary value.
        </div>
      </div>

      {/* Policy Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2.5 text-cyan-400 font-bold text-sm">
            <Database className="w-4 h-4" />
            <span>Zero Permanent Email Storage</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            We do not store email contents in a permanent database. Incoming emails are fetched on demand from the provider and rendered in your browser. When a mailbox expires or is cleared, all cached associations are permanently deleted.
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2.5 text-sky-400 font-bold text-sm">
            <Lock className="w-4 h-4" />
            <span>No Account Registration Required</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            We never ask for your real name, phone number, password, or credit card. All mailboxes are generated anonymously and tied only to your active browser session.
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2.5 text-blue-400 font-bold text-sm">
            <EyeOff className="w-4 h-4" />
            <span>No Trackers or Behavioral Profiling</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            We do not sell user data or deploy invasive advertising pixels. HTML emails are sanitized to remove hidden tracking beacons and third-party trackers before display.
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
            <Shield className="w-4 h-4" />
            <span>Abuse Prevention & Rate Limits</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            To prevent spamming and automated abuse, request limits and cooldowns are applied to address creation and refresh endpoints. We comply with standard internet safety protocols.
          </p>
        </div>
      </div>

      {/* Realistic Privacy Statement */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-3 leading-relaxed">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400" />
          <span>Realistic Security & Disclaimer</span>
        </h3>
        <p>
          While disposable email provides privacy against unsolicited promotional marketing and unwanted mailing lists, we do not claim to provide "100% untraceable anonymity." System administrators and underlying network providers may maintain standard ephemeral server logs for network health, DDoS mitigation, and rate limiting.
        </p>
        <p>
          By using this service, you agree not to use Samaksh TempMail for unlawful activities, harassment, unauthorized access, fraud, or spam distribution.
        </p>
      </div>
    </section>
  );
};
