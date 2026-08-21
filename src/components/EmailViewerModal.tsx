import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  Calendar,
  Check,
  Code,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  KeyRound,
  Link2,
  Lock,
  Mail,
  Paperclip,
  Printer,
  Shield,
  Sparkles,
  Trash2,
  User,
  X,
  Zap,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { extractEmailLinks, ExtractedLink } from '../lib/linkExtractor.js';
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
  const [copiedLinkUrl, setCopiedLinkUrl] = useState<string | null>(null);
  const [showAllLinks, setShowAllLinks] = useState(false);

  const detail = message as EmailDetail | null;

  // Extract and clean HTML and text content
  const { rawHtml, sanitizedHtml, textContent, displaySubject, extractedLinks } = useMemo(() => {
    if (!message) {
      return {
        rawHtml: '',
        sanitizedHtml: '',
        textContent: '',
        displaySubject: '',
        extractedLinks: [] as ExtractedLink[],
      };
    }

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

    const links = extractEmailLinks(preparedHtml || htmlStr, cleanText);

    return {
      rawHtml: preparedHtml || htmlStr,
      sanitizedHtml: cleanSanitized,
      textContent: cleanText,
      displaySubject: cleanSubject,
      extractedLinks: links,
    };
  }, [message, detail]);

  if (!isOpen || (!message && !isLoading)) return null;

  if (isLoading && !message) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="text-base font-bold text-white">Loading Message Content...</h3>
          <p className="text-xs text-slate-400">Decrypting message body and extracting verification codes & links.</p>
        </div>
      </div>
    );
  }

  if (!message) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLinkUrl(url);
    setTimeout(() => setCopiedLinkUrl(null), 2000);
  };

  const primaryActionLink = extractedLinks.find((l) => l.isAction) || (extractedLinks.length > 0 ? extractedLinks[0] : null);
  const otpCode = message.detectedOtp?.code;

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

        {/* ULTRA-AESTHETIC OTP SHOWCASE BANNER */}
        {otpCode && (
          <div className="p-4 sm:p-5 bg-gradient-to-r from-cyan-950/90 via-slate-900 to-indigo-950/90 border-b border-cyan-500/40 relative overflow-hidden shrink-0 shadow-lg">
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-cyan-500/15 rounded-full blur-2xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
                    <span>Instant Verification Code</span>
                  </span>
                  <span className="text-[11px] text-slate-400">1-Click Auto-Copy</span>
                </div>

                {/* Digit-by-digit aesthetic cards */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap pt-1">
                  {otpCode.split('').map((char, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex items-center justify-center min-w-[34px] sm:min-w-[42px] h-10 sm:h-12 px-2 rounded-xl font-mono text-lg sm:text-2xl font-black shadow-md border transition-all ${
                        char === '-'
                          ? 'bg-transparent border-transparent text-slate-500 text-base min-w-[12px]'
                          : 'bg-slate-950/90 border-cyan-500/50 text-cyan-300 shadow-cyan-500/10'
                      }`}
                    >
                      {char}
                    </span>
                  ))}
                </div>

                {message.detectedOtp?.contextSnippet && (
                  <p className="text-[11px] text-slate-400 italic max-w-xl truncate pt-0.5">
                    "{message.detectedOtp.contextSnippet}"
                  </p>
                )}
              </div>

              {/* Copy Button */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onCopyOtp(otpCode)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-cyan-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                >
                  {copiedOtp === otpCode ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-950 font-extrabold stroke-[3]" />
                      <span>Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-950" />
                      <span>Copy OTP ({otpCode})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACTIONABLE VERIFICATION & ACTIVATION LINKS BANNER */}
        {primaryActionLink && (
          <div className="p-3 sm:p-4 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border-b border-emerald-500/30 shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40 shrink-0 mt-0.5">
                  <Link2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-white">Action / Verification Link Detected</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold border border-emerald-500/30">
                      {primaryActionLink.category.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate max-w-md font-mono mt-0.5" title={primaryActionLink.url}>
                    {primaryActionLink.url}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={primaryActionLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
                >
                  <span>{primaryActionLink.label || 'Open Link'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={() => handleCopyLink(primaryActionLink.url)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700"
                  title="Copy link address"
                >
                  {copiedLinkUrl === primaryActionLink.url ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                {extractedLinks.length > 1 && (
                  <button
                    onClick={() => setShowAllLinks(!showAllLinks)}
                    className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium border border-slate-700"
                  >
                    {showAllLinks ? 'Hide Links' : `All Links (${extractedLinks.length})`}
                  </button>
                )}
              </div>
            </div>

            {/* Expanded List of all links */}
            {showAllLinks && extractedLinks.length > 1 && (
              <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2 max-h-36 overflow-y-auto pr-1">
                {extractedLinks.map((link, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-xs"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <div className="min-w-0 truncate font-mono text-[11px] text-slate-300" title={link.url}>
                        {link.url}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopyLink(link.url)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
                        title="Copy link"
                      >
                        {copiedLinkUrl === link.url ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 font-semibold text-[10px] flex items-center gap-1"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Sender & Meta details container */}
        <div className="p-3 sm:p-4 bg-slate-950/50 border-b border-slate-800 text-xs space-y-1.5 shrink-0">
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
                  HTML & Visuals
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
            <span>Real MX Sandbox • Instant OTPs & Direct Action Links</span>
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
