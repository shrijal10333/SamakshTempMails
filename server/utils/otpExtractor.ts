import { DetectedOtp } from '../../src/types.js';

/**
 * High-Precision OTP & Verification Code Extractor.
 * Strictly detects genuine one-time passwords and authentication codes
 * while rejecting phone numbers, dates, timestamps, zip codes, tracking IDs, and random numbers.
 */
export function extractOtp(subject: string = '', text: string = '', htmlSnippets: string[] = []): DetectedOtp | null {
  const cleanSubject = decodeHtmlEntities(subject || '');
  const cleanText = decodeHtmlEntities(text || '');
  const cleanHtmlText = htmlSnippets.map((h) => decodeHtmlEntities(stripHtmlTags(h))).join('\n');

  const combinedContent = [cleanSubject, cleanText, cleanHtmlText].filter(Boolean).join('\n');

  if (!combinedContent.trim()) {
    return null;
  }

  // Strict OTP extraction patterns with explicit verification context
  const strictContextPatterns: Array<{ regex: RegExp; confidence: number; extractGroup?: number }> = [
    // 1. "123456 is your [Brand] verification code / OTP / security code"
    {
      regex: /\b([0-9]{4,8})\s+(?:is\s+(?:your|the)\s+(?:[a-zA-Z0-9_\-.]+\s+)?(?:verification|security|confirmation|validation|login|auth|one-time|access|sign-in)\s*(?:code|pin|passcode|otp|password|token))\b/i,
      confidence: 0.98,
    },
    // 2. "verification code: 123456" / "verification code is: 123456" / "security code: 123456"
    {
      regex: /(?:verification|verify|security|confirmation|validation|login|auth|authorization|access|one-time|passcode|sign-in|2fa|mfa)\s+(?:code|password|passcode|pin|token)?\s*(?:is|:|=|-|–)?\s*[:\s]*\b([0-9]{4,8})\b/i,
      confidence: 0.95,
    },
    // 3. "Your OTP is 123456" or "OTP: 123456" or "OTP : 123456"
    {
      regex: /(?:your|the)?\s*\b(?:OTP|2FA|MFA|V-CODE|PIN)\b\s*(?:is|:|=|-|–)?\s*[:\s]*\b([0-9]{4,8})\b/i,
      confidence: 0.96,
    },
    // 4. "use 123456 to verify your account" / "enter 123456"
    {
      regex: /(?:use|enter|type|input)\s+([0-9]{4,8})\s+(?:to\s+(?:verify|login|log\s*in|authenticate|confirm|complete|sign\s*in)|as\s+your\s+(?:code|pin|otp))/i,
      confidence: 0.94,
    },
    // 5. "code: 123456" or "code is: 123456"
    {
      regex: /\bcode\s*(?:is|:|=|-|–)\s*[:\s]*\b([0-9]{4,8})\b/i,
      confidence: 0.92,
    },
    // 6. Google style "G-123456"
    {
      regex: /\b(G-[0-9]{6})\b/i,
      confidence: 0.98,
    },
    // 7. Hyphenated 6-digit codes like "123-456" with explicit verification keyword nearby
    {
      regex: /(?:verification|verify|security|auth|code|login|otp)\s*(?:is|:|=|-)?\s*([0-9]{3}-[0-9]{3})\b/i,
      confidence: 0.94,
    },
    // 8. Alphanumeric security code with explicit keyword (e.g., "Verification code: 7K9P2X")
    {
      regex: /(?:verification|security|confirmation|login)\s+code\s*[:=\-–]\s*([A-Z0-9]{5,8})\b/i,
      confidence: 0.93,
    },
  ];

  for (const item of strictContextPatterns) {
    const match = combinedContent.match(item.regex);
    if (match && match[1]) {
      const rawCode = match[1].trim();
      const cleanCode = rawCode.replace(/[\s-]/g, '');

      // Guard: Ignore if it looks like a year (e.g., 2024, 2025, 2026, 2027) unless explicitly matched by high-confidence OTP rule
      if (/^(19\d\d|20\d\d)$/.test(cleanCode) && !/(?:otp|pin|passcode|token)/i.test(match[0])) {
        continue;
      }

      // Guard: Ignore if preceded by currency symbols ($1234, €5000, etc.)
      const matchIndex = match.index || 0;
      const charBefore = combinedContent.charAt(Math.max(0, matchIndex - 1));
      if (['$', '€', '£', '¥', '₹'].includes(charBefore)) {
        continue;
      }

      const snippet = extractSnippet(combinedContent, matchIndex, match[0].length);

      let type: DetectedOtp['type'] = 'generic';
      if (/^[0-9]{6}$/.test(cleanCode)) type = 'numeric-6';
      else if (/^[0-9]{4}$/.test(cleanCode)) type = 'numeric-4';
      else if (/^[0-9]{5}$/.test(cleanCode)) type = 'numeric-5';
      else if (/^[0-9]{8}$/.test(cleanCode)) type = 'numeric-8';
      else if (/^[A-Za-z0-9\-_]+$/.test(cleanCode)) type = 'alphanumeric';

      return {
        code: rawCode,
        type,
        contextSnippet: snippet,
        confidence: item.confidence,
      };
    }
  }

  // Subject line high-confidence check only if explicit OTP/Verification terms exist
  if (/(?:verification\s*code|verify|your\s*otp|security\s*code|login\s*code|confirmation\s*code)/i.test(cleanSubject)) {
    const subjectMatch = cleanSubject.match(/\b([0-9]{4,8})\b/);
    if (subjectMatch && subjectMatch[1]) {
      const code = subjectMatch[1];
      if (!/^(19\d\d|20\d\d)$/.test(code)) {
        return {
          code,
          type: code.length === 6 ? 'numeric-6' : code.length === 4 ? 'numeric-4' : 'generic',
          contextSnippet: `Subject: "${cleanSubject.trim()}"`,
          confidence: 0.92,
        };
      }
    }
  }

  return null;
}

function stripHtmlTags(html: string): string {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeHtmlEntities(str: string): string {
  if (!str) return '';
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–');
}

function extractSnippet(text: string, index: number, matchLength: number): string {
  const start = Math.max(0, index - 35);
  const end = Math.min(text.length, index + matchLength + 45);
  let snippet = text.slice(start, end).replace(/\s+/g, ' ').trim();
  if (start > 0) snippet = '...' + snippet;
  if (end < text.length) snippet = snippet + '...';
  return snippet;
}

