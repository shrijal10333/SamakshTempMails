import { Check, Copy, QrCode, X } from 'lucide-react';
import React, { useState } from 'react';

interface QrCodeModalProps {
  email: string;
  isOpen: boolean;
  onClose: () => void;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ email, isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Use reliable public QR service for email link
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(email)}&bgcolor=0f172a&color=38bdf8&margin=12`;

  const handleCopy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-sm glass-panel p-6 rounded-2xl border border-slate-700 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4 text-cyan-400">
          <QrCode className="w-5 h-5" />
          <h3 className="font-bold text-base text-white">Scan Email on Mobile</h3>
        </div>

        <div className="flex justify-center p-4 bg-slate-900/90 rounded-xl border border-slate-800 mb-4">
          <img
            src={qrUrl}
            alt={`QR code for ${email}`}
            width={200}
            height={200}
            className="rounded-lg shadow-inner"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="text-center">
          <p className="text-xs text-slate-400 mb-2 font-mono break-all px-2 select-all">
            {email}
          </p>
          <button
            onClick={handleCopy}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center justify-center gap-2 border border-slate-700 transition-all"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Email Address'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
