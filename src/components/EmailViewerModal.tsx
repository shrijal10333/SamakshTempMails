import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  Calendar,
  Check,
  Code,
  Copy,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Mail,
  Paperclip,
  Printer,
  Shield,
  Trash2,
  User,
  X,
  Zap,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { decodeQuotedPrintable, prepareEmailHtml } from '../lib/mimeUtils.js';
import { EmailDetail, EmailSummary } from '../types.js';

interface EmailViewerModalProps {
  email?: EmailDetail | EmailSummary | null;
  message?: EmailDetail | EmailSummary | null;
  isOpen: boolean;
  isLoading?: boolean;
  onClose: () => void;
  onDelete: (msgId: string) => void;
  onCopyOtp: (otp: string, e?: React.MouseEvent) => void;
  copiedOtp: string | null;
}

export const EmailViewerModal: React.FC<EmailViewerModalProps> = ({
  email,
  message: msgProp,
  isOpen,
  isLoading,
  onClose,
  onDelete,
  onCopyOtp,
  copiedOtp,
}) => {
  const message = email || msgProp;
  const [viewMode, setViewMode] = useState<'html' | 'text' | 'raw'>('html');
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [allowImages, setAllowImages] = useState(true);

  const detail = message as EmailDetail | null;

  // Extract and clean HTML and text content
  const { rawHtml, sanitizedHtml, textContent, displaySubject } = useMemo(() => {
    if (!message) return { rawHtml: '', sanitizedHtml: '', textContent: '', displaySubject: '' };

    let htmlStr = '';
    if (detail?.html) {
      if (Array.isArray(detail.html) && detail.html.length > 0) {
        htmlStr = detail.html.join('\n');
      } else if (typeof detail.html === 'string') {
        htmlStr = detail.html;
      }
    }

    // Decode Quoted-Printable if present
    const preparedHtml = prepareEmailHtml(htmlStr);

    const cleanSanitized = preparedHtml
      ? DOMPurify.sanitize(preparedHtml, {
          ADD_TAGS: ['style', 'svg', 'path', 'center'],
          ADD_ATTR: [
            'target',
            'referrerpolicy',
            'style',
            'class',
            'align',
            'valign',
            'bgcolor',
            'border',
            'cellpadding',
            'cellspacing',
            'width',
            'height',
          ],
        })
      : '';

    const rawText = detail?.text || message.intro || 'No text content available.';
    const cleanText = decodeQuotedPrintable(rawText);
    const cleanSubject = decodeQuotedPrintable(message.subject || '(No Subject)');

    return {
      rawHtml: preparedHtml || htmlStr,
      sanitizedHtml: cleanSanitized,
      textContent: cleanText,
      displaySubject: cleanSubject,
    };
  }, [message, detail]);

  if (!isOpen || (!message && !isLoading)) return null;

  if (isLoading && !message) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="text-base font-bold text-white">Loading Message Content...</h3>
          <p className="text-xs text-slate-400">Decrypting message body and extracting verification codes.</p>
        </div>
      </div>
    );
  }

  if (!message) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopySubject = () => {
    navigator.clipboard.writeText(displaySubject);
    setCopiedSubject(true);
    setTimeout(() => setCopiedSubject(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-200 backdrop-blur-lg">
        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/80 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate" title={displaySubject}>
                {displaySubject}
              </h2>
              <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5 truncate">
                <span>
                  From: <strong className="text-slate-200">{message.from.name || message.from.address}</strong>
                </span>
                <span>•</span>
                <span>{new Date(message.receivedAtTimestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handlePrint}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors hidden sm:inline-flex"
              title="Print email"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                onDelete(message.id);
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Delete message"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* OTP High-Priority Banner (If extracted) */}
        {message.detectedOtp && (
          <div className="p-3 sm:p-4 bg-gradient-to-r from-purple-950/80 via-purple-900/50 to-slate-900 border-b border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-500/40 shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">Verification Code Detected</span>
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                    High Confidence
                  </span>
                </div>
                <div className="font-mono text-lg sm:text-2xl font-extrabold text-purple-200 tracking-wider">
                  {message.detectedOtp.code}
                </div>
              </div>
            </div>

            <button
              onClick={() => onCopyOtp(message.detectedOtp!.code)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/25 flex items-center justify-center gap-1.5 transition-all shrink-0 active:scale-95"
            >
              {copiedOtp === message.detectedOtp.code ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy OTP Code</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Sender & Meta details container */}
        <div className="p-4 bg-slate-950/50 border-b border-slate-800 text-xs space-y-1.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-slate-500 font-semibold">From: </span>
              <span className="font-medium text-white">{message.from.name || message.from.address}</span>
              <span className="text-slate-400 font-mono ml-1.5">&lt;{message.from.address}&gt;</span>
            </div>
            <div className="text-slate-400">
              <span className="text-slate-500">Size: </span>
              <span className="font-mono">{Math.round((message.size || 0) / 1024)} KB</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-slate-500 font-semibold">To: </span>
              <span className="text-slate-300 font-mono">
                {message.to?.map((t) => t.address).join(', ') || 'Your Disposable Address'}
              </span>
            </div>
            {/* View mode toggle */}
            <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
              {sanitizedHtml && (
                <button
                  onClick={() => setViewMode('html')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                    viewMode === 'html' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  HTML & Images
                </button>
              )}
              <button
                onClick={() => setViewMode('text')}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                  viewMode === 'text' || (!sanitizedHtml && viewMode === 'html')
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Clean Text
              </button>
              <button
                onClick={() => setViewMode('raw')}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                  viewMode === 'raw' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Raw / Code
              </button>
            </div>
          </div>
        </div>

        {/* Main Email Content Body */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto custom-scrollbar bg-slate-950/40">
          {viewMode === 'html' && sanitizedHtml ? (
            <div className="p-4 sm:p-6 bg-white text-slate-900 rounded-xl overflow-x-auto shadow-lg">
              <div
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                className="email-html-wrapper prose prose-sm max-w-none text-slate-900 leading-relaxed font-sans"
              />
            </div>
          ) : viewMode === 'raw' ? (
            <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {rawHtml || textContent}
            </pre>
          ) : (
            <div className="p-5 bg-slate-900/80 rounded-xl border border-slate-800/80 text-xs sm:text-sm text-slate-100 whitespace-pre-wrap font-sans leading-relaxed tracking-wide shadow-inner">
              {textContent}
            </div>
          )}

          {/* Attachments Section */}
          {detail?.attachments && detail.attachments.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-800">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Paperclip className="w-4 h-4 text-cyan-400" />
                <span>Attachments ({detail.attachments.length})</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {detail.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate" title={att.filename}>
                          {att.filename}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {Math.round(att.size / 1024)} KB
                        </div>
                      </div>
                    </div>

                    {att.downloadUrl && (
                      <a
                        href={att.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 transition-colors"
                        title="Download file"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 px-5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Encrypted In-Memory Sandbox • Images & OTPs Safe</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
