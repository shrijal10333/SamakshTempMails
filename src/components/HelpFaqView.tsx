import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Flame,
  HelpCircle,
  KeyRound,
  Lock,
  Mail,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';

export const HelpFaqView: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What is Samaksh TempMail and how does it work?',
      a: 'Samaksh TempMail is a high-speed disposable email platform designed to protect your primary inbox from spam, data leaks, and aggressive trackers. Every disposable email generated connects directly to our multi-node email receiving cluster and receives real messages within seconds.',
    },
    {
      q: 'How does the automatic OTP extraction work?',
      a: 'Our server analyzes incoming email payloads using pattern recognition algorithms designed for 4-digit, 6-digit, 8-digit, and alphanumeric one-time passcodes. When an OTP is identified, a high-priority copy button is surfaced directly in your inbox.',
    },
    {
      q: 'How do I earn Samaksh Coins (🪙)?',
      a: 'You can earn coins by claiming your progressive 7-day Daily Login Reward (+25 to +200 🪙), generating new disposable emails (+5 🪙), receiving verification codes (+10 🪙), and completing achievement milestones (up to +1,200 🪙).',
    },
    {
      q: 'What can I spend my Samaksh Coins on in the Coin Shop?',
      a: 'Samaksh Coins can be used to unlock exclusive cosmetic profile badges (such as the Golden Monarch Crown or Cyan Aegis), glowing titles (such as "⚡ OTP Whisperer"), and custom dashboard theme styles.',
    },
    {
      q: 'What happens if I miss a day on my daily streak?',
      a: 'If more than 48 hours elapse without claiming your daily reward, your streak resets back to Day 1. Keeping your streak active grants increasing daily rewards and unlocks rare achievement trophies.',
    },
    {
      q: 'Is my inbox private and secure?',
      a: 'Yes. All email HTML bodies are sanitized client-side using DOMPurify inside sandboxed frames, stripping out malicious scripts, tracking pixels, and unauthorized third-party embeds.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-cyan-400" />
          <span>Help & Knowledge Center</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Everything you need to know about disposable inboxes, OTP extractions, and the economy system.
        </p>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <Zap className="w-5 h-5 text-cyan-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Instant Verification</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Compatible with modern signup forms, service trials, and software activations.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <Shield className="w-5 h-5 text-emerald-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Zero Tracking</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            No phone numbers, personal identifiers, or credit cards required.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <Coins className="w-5 h-5 text-amber-400 mb-2" />
          <h4 className="text-xs font-bold text-white">Gamified Rewards</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Earn rewards while staying private and level up your anonymous profile rank.
          </p>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden divide-y divide-slate-800">
        {faqs.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div key={idx} className="p-4 sm:p-5">
              <button
                onClick={() => setOpenFaq(isOpen ? null : idx)}
                className="w-full flex items-center justify-between text-left gap-3"
              >
                <span className="text-xs sm:text-sm font-bold text-white">{faq.q}</span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {isOpen && (
                <p className="text-xs text-slate-300 mt-2.5 leading-relaxed pl-1 border-l-2 border-cyan-500/40">
                  {faq.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
