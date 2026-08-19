import { Check, Copy, Globe, KeyRound, Lock, RefreshCw, Shield, Sparkles, Zap } from 'lucide-react';
import React from 'react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: <Zap className="w-5 h-5 text-cyan-400" />,
      title: 'Zero Latency Live Delivery',
      description: 'Receive verification emails, password reset links, and confirmation messages in seconds through our high-speed polling system.',
    },
    {
      icon: <KeyRound className="w-5 h-5 text-sky-400" />,
      title: 'Automated OTP Extractor',
      description: 'Our real-time engine detects 4, 6, and 8-digit verification codes and highlights them for instant 1-click clipboard copying.',
    },
    {
      icon: <Lock className="w-5 h-5 text-blue-400" />,
      title: 'HTML Sandboxing & Safety',
      description: 'All HTML emails pass through DOMPurify sanitization. Dangerous scripts, trackers, and malicious iframes are completely stripped.',
    },
    {
      icon: <Globe className="w-5 h-5 text-teal-400" />,
      title: 'Multi-Domain Support',
      description: 'Choose from multiple active receiving domains or customize your own username prefix to match your testing requirements.',
    },
    {
      icon: <Shield className="w-5 h-5 text-indigo-400" />,
      title: 'No Registration Required',
      description: 'No passwords to remember, no phone numbers, and no credit cards. Generate an address instantly and dispose of it whenever you are done.',
    },
    {
      icon: <RefreshCw className="w-5 h-5 text-emerald-400" />,
      title: 'Background Sync & Mobile Friendly',
      description: 'Works seamlessly on desktop, tablets, and phones with built-in QR code scanning for effortless cross-device testing.',
    },
  ];

  return (
    <section className="py-12 px-4 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Core Capabilities</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          Engineered for Speed, Privacy & Simplicity
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto mt-2">
          Everything you need for testing signups, verifying services, and maintaining inbox hygiene without sacrificing your real email address.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((feat, idx) => (
          <div
            key={idx}
            className="glass-panel glass-panel-hover p-5 rounded-2xl border border-slate-800 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4">
                {feat.icon}
              </div>
              <h3 className="font-bold text-base text-white mb-2">{feat.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{feat.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
