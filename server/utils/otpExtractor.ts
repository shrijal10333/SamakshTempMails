import { DetectedOtp } from '../../src/types.js';

/**
 * Intelligent OTP and verification code extractor.
 * Analyzes subject line, text body, and HTML snippet to detect genuine verification codes.
 * Detects OpenAI, ChatGPT, Google, GitHub, Discord, Banking, and standard 4-8 digit OTPs.
 */
export function extractOtp(subject: string = '', text: string = '', htmlSnippets: string[] = []): DetectedOtp | null {
  const cleanSubject = decodeHtmlEntities(subject || '');
  const cleanText = decodeHtmlEntities(text || '');
  const cleanHtmlText = htmlSnippets.map((h) => decodeHtmlEntities(stripHtmlTags(h))).join('\n');

  const combinedContent = [
    cleanSubject,
    cleanText,
    cleanHtmlText,
  ].filter(Boolean).join('\n');

  if (!combinedContent.trim()) {
    return null;
  }

  // 1. High confidence contextual patterns
  const contextualPatterns = [
    // "123456 is your verification code" / "123456 is your OpenAI verification code"
    /\b([0-9]{4,8})\s+(?:is\s+your\s+(?:[a-zA-Z0-9_\-.]+\s+)?(?:verification|security|confirmation|validation|login|auth|one-time|access)?\s*(?:code|pin|passcode|otp|password))/i,
    // "123456 is the verification code"
    /\b([0-9]{4,8})\s+(?:is\s+the\s+(?:[a-zA-Z0-9_\-.]+\s+)?(?:verification|security|confirmation|validation|login|auth|one-time)?\s*(?:code|pin|passcode|otp))/i,
    // "verification code: 123456" / "verification code is: 123456" / "verify code: 123456"
    /(?:verification|verify|security|confirmation|validation|login|auth|authorization|access|one-time|passcode|secret|pin)\s+(?:code|password|passcode|number|pin)?\s*(?:is|:|=|-|–)?\s*[:\s]*([0-9]{4,8})/i,
    // "OTP: 123456" or "OTP is 123456" or "Your OTP: 123456"
    /(?:your|the)?\s*\b(?:OTP|2FA|MFA|PIN|V-CODE)\b\s*(?:is|:|=|-|–)?\s*[:\s]*([0-9]{4,8})/i,
    // "code: 123456" or "code 123456"
    /\bcode\s*[:=\-–]\s*([0-9]{4,8})\b/i,
    // "use 123456 to verify" / "enter 123456"
    /(?:use|enter|type)\s+([0-9]{4,8})\s+(?:to\s+(?:verify|login|authenticate|confirm|complete)|as\s+your)/i,
    // Hyphenated codes like "123-456" or "G-123456"
    /(?:verification|security|auth|google|github|discord)?\s*(?:code)?\s*[:\s]*([0-9]{3}-[0-9]{3})/i,
    // "G-123456" (Google style)
    /\b(G-[0-9]{6})\b/i,
    // Alphanumeric security codes (e.g., "Code: ABC-1234", "Verification code: 7K9P2X")
    /(?:verification|security|confirmation)\s+code\s*[:=\-–]\s*([A-Z0-9]{5,8})\b/i,
  ];

  for (const pattern of contextualPatterns) {
    const match = combinedContent.match(pattern);
    if (match && match[1]) {
      const rawCode = match[1].trim();
      const cleanCode = rawCode.replace(/\s+/g, '');
      const snippet = extractSnippet(combinedContent, match.index || 0, match[0].length);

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
        confidence: 0.95,
      };
    }
  }

  // 2. Look for large highlighted numeric blocks in subject
  const subjectCodeMatch = cleanSubject.match(/\b([0-9]{4,8})\b/);
  if (subjectCodeMatch && /code|otp|verify|verification|pin|login|auth|security/i.test(cleanSubject)) {
    const rawCode = subjectCodeMatch[1];
    return {
      code: rawCode,
      type: rawCode.length === 6 ? 'numeric-6' : 'generic',
      contextSnippet: `Subject: "${cleanSubject.trim()}"`,
      confidence: 0.9,
    };
  }

  // 3. Fallback: isolated 4-8 digit number in text containing auth keywords
  const generalMatch = cleanText.slice(0, 1000).match(/\b([0-9]{4,8})\b/);
  if (generalMatch && /verify|verification|account|confirm|code|login|sign\s*in|security|authenticate|otp/i.test(cleanText.slice(0, 1000))) {
    const snippet = extractSnippet(cleanText, generalMatch.index || 0, generalMatch[0].length);
    return {
      code: generalMatch[1],
      type: generalMatch[1].length === 6 ? 'numeric-6' : 'generic',
      contextSnippet: snippet,
      confidence: 0.85,
    };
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
  const start = Math.max(0, index - 40);
  const end = Math.min(text.length, index + matchLength + 50);
  let snippet = text.slice(start, end).replace(/\s+/g, ' ').trim();
  if (start > 0) snippet = '...' + snippet;
  if (end < text.length) snippet = snippet + '...';
  return snippet;
}
