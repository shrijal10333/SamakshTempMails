import { ChevronDown, HelpCircle } from 'lucide-react';
import React, { useState } from 'react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What is Samaksh TempMail and how does it work?',
      a: 'Samaksh TempMail provides disposable, temporary email addresses that receive messages in real-time. When you open the page, a live mailbox is generated immediately. You can copy the address, use it to register on services or test apps, and receive incoming emails directly in your browser without ever creating an account or revealing your personal email.',
    },
    {
      q: 'Can I receive OTPs and verification codes?',
      a: 'Yes! Our built-in OTP detection engine automatically scans incoming emails for 4-digit, 6-digit, 8-digit, and alphanumeric security codes. The code is highlighted at the top with a convenient 1-click copy button.',
    },
    {
      q: 'How long does a disposable mailbox stay active?',
      a: 'Your disposable mailbox remains active for as long as your session is open and for several hours of inactivity. Once abandoned or cleared, messages and addresses are automatically purged to preserve privacy and server hygiene.',
    },
    {
      q: 'Can I choose my own username or domain?',
      a: 'Yes, click "Customize Alias & Domain" on the main email card to type a custom username prefix or select from the list of currently active provider domains.',
    },
    {
      q: 'Can I use this for banking, government services, or sensitive logins?',
      a: 'No. Disposable email services are designed for temporary verifications, app testing, and spam prevention. Because temporary inboxes are ephemeral and not permanently recoverable, you should NEVER use disposable mail for banking, financial accounts, critical work credentials, or healthcare services.',
    },
    {
      q: 'Are HTML emails safe to view here?',
      a: 'Yes. All incoming HTML emails are thoroughly sanitized through DOMPurify before rendering in your browser. Scripts, executable tags, tracking pixels, and malicious iframes are completely stripped for your protection.',
    },
  ];

  return (
    <section className="py-12 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Frequently Asked Questions</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          Everything You Need to Know
        </h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto mt-2">
          Clear answers about mailbox lifetime, privacy protection, and supported features.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="glass-panel rounded-xl border border-slate-800/90 overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-cyan-300 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-300 border-t border-slate-800/60 pt-3 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
