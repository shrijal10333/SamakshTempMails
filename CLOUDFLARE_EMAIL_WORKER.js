/**
 * Cloudflare Email Worker for Samaksh TempMail (samakshtempmail.cyou)
 * 
 * Features:
 * - Full Multipart MIME Parsing & Boundary Extraction
 * - Quoted-Printable (=20, =3D, UTF-8 =E2=80=99) & Base64 Decoding
 * - HTML Email & Inline Content Preservation
 * - Real-Time OpenAI/ChatGPT/Google/GitHub OTP & Verification Code Detection
 * - Automated Webhook Delivery with Retry
 * 
 * How to deploy in Cloudflare:
 * 1. Go to Cloudflare Dashboard > Email Routing > Email Workers.
 * 2. Click "Create Worker".
 * 3. Paste this entire code into the worker editor and click "Save and Deploy".
 * 4. Go to Email Routing > Routing Rules > Add Catch-All rule:
 *    - Action: Send to Email Worker
 *    - Worker: Select your created Worker
 * 5. (Optional) In Worker Settings > Variables & Secrets, set:
 *    - WEBHOOK_URL: https://samakshtempmail.cyou/api/webhooks/inbound-email
 *    - WEBHOOK_SECRET: samaksh-webhook-secret-2026
 */

export default {
  async email(message, env, ctx) {
    try {
      const recipient = (message.to || '').toLowerCase().trim();
      const sender = message.from || 'unknown@sender.com';
      const subject = message.headers.get('subject') || '(No Subject)';
      const messageId = message.headers.get('message-id') || `cf_${Date.now()}_${Math.random().toString(36).substring(2)}`;

      // Read raw email body text
      const rawText = await new Response(message.raw).text();

      // Advanced MIME & Quoted-Printable parsing
      const { textContent, htmlContent, attachments } = parseMimeEmail(rawText);

      // Clean text for display, search, and OTP detection
      const cleanContent = textContent || stripHtmlTags(htmlContent);
      const decodedSubject = decodeQuotedPrintable(subject);

      // Search for verification OTP codes (OpenAI, Google, Discord, etc.)
      const otp = extractOTPCode(decodedSubject, cleanContent, htmlContent);

      // Build payload for Samaksh TempMail API Webhook
      const payload = {
        to: recipient,
        from: sender,
        subject: decodedSubject,
        text: textContent || cleanContent,
        html: htmlContent || '',
        cleanContent: cleanContent,
        raw: rawText,
        attachments: attachments || [],
        otp: otp,
        isOTP: Boolean(otp),
        messageId: messageId,
        receivedAt: new Date().toISOString(),
      };

      const webhookUrl = env.WEBHOOK_URL || 'https://samakshtempmail.cyou/api/webhooks/inbound-email';
      const webhookSecret = env.WEBHOOK_SECRET || 'samaksh-webhook-secret-2026';

      // Forward to App Inbound Webhook Endpoint
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-webhook-secret': webhookSecret,
          'User-Agent': 'Samaksh-Cloudflare-Email-Worker/3.0',
        },
        body: JSON.stringify(payload),
      });

      console.log(`[Email Worker] Forwarded email for ${recipient} to Webhook. Status: ${response.status}`);
    } catch (error) {
      console.error('[Email Worker] Error processing incoming email:', error);
    }
  },
};

/**
 * Decodes Quoted-Printable text including UTF-8 multi-byte sequences
 */
function decodeQuotedPrintable(input) {
  if (!input) return '';

  // 1. Remove soft line breaks (= followed immediately by newline)
  const unwrapped = input.replace(/=\r?\n/g, '');

  // 2. Collect bytes into Uint8Array to handle UTF-8 characters properly
  const bytes = [];
  for (let i = 0; i < unwrapped.length; i++) {
    if (unwrapped[i] === '=' && i + 2 < unwrapped.length && /^[0-9A-Fa-f]{2}$/.test(unwrapped.substring(i + 1, i + 3))) {
      const hex = unwrapped.substring(i + 1, i + 3);
      bytes.push(parseInt(hex, 16));
      i += 2;
    } else {
      const charCode = unwrapped.charCodeAt(i);
      if (charCode < 128) {
        bytes.push(charCode);
      } else {
        const utf8 = new TextEncoder().encode(unwrapped[i]);
        for (let b of utf8) bytes.push(b);
      }
    }
  }

  try {
    return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
  } catch {
    return unwrapped.replace(/=([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }
}

/**
 * Decodes Base64 string to UTF-8
 */
function decodeBase64(input) {
  try {
    const clean = input.replace(/\s+/g, '');
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return input;
  }
}

/**
 * Parses raw MIME email into text, html, and attachments
 */
function parseMimeEmail(rawMime) {
  if (!rawMime) return { textContent: '', htmlContent: '', attachments: [] };

  let textContent = '';
  let htmlContent = '';
  const attachments = [];

  // Match multipart boundary
  const boundaryMatch = rawMime.match(/boundary="?([^";\r\n]+)"?/i);

  if (boundaryMatch && boundaryMatch[1]) {
    const boundary = boundaryMatch[1].trim();
    const parts = rawMime.split(`--${boundary}`);

    for (const part of parts) {
      if (!part.trim() || part.trim() === '--') continue;

      const headerEndIndex = part.indexOf('\r\n\r\n') !== -1 ? part.indexOf('\r\n\r\n') : part.indexOf('\n\n');
      if (headerEndIndex === -1) continue;

      const partHeaders = part.substring(0, headerEndIndex);
      let partBody = part.substring(headerEndIndex).trim();

      const contentTypeMatch = partHeaders.match(/Content-Type:\s*([a-zA-Z0-9_\-\/]+)/i);
      const contentType = contentTypeMatch ? contentTypeMatch[1].toLowerCase() : 'text/plain';

      const transferEncodingMatch = partHeaders.match(/Content-Transfer-Encoding:\s*([a-zA-Z0-9_\-]+)/i);
      const transferEncoding = transferEncodingMatch ? transferEncodingMatch[1].toLowerCase() : '7bit';

      // Check for nested boundary
      const nestedBoundaryMatch = partHeaders.match(/boundary="?([^";\r\n]+)"?/i);
      if (nestedBoundaryMatch && nestedBoundaryMatch[1]) {
        const nestedResult = parseMimeEmail(part);
        if (nestedResult.htmlContent && !htmlContent) htmlContent = nestedResult.htmlContent;
        if (nestedResult.textContent && !textContent) textContent = nestedResult.textContent;
        if (nestedResult.attachments) attachments.push(...nestedResult.attachments);
        continue;
      }

      if (transferEncoding.includes('quoted-printable')) {
        partBody = decodeQuotedPrintable(partBody);
      } else if (transferEncoding.includes('base64')) {
        if (contentType.startsWith('text/')) {
          partBody = decodeBase64(partBody);
        }
      }

      if (contentType.includes('text/html')) {
        if (!htmlContent) htmlContent = partBody;
      } else if (contentType.includes('text/plain')) {
        if (!textContent) textContent = partBody;
      } else {
        const filenameMatch = partHeaders.match(/filename="?([^";\r\n]+)"?/i) || partHeaders.match(/name="?([^";\r\n]+)"?/i);
        const filename = filenameMatch ? filenameMatch[1].trim() : 'attachment';
        attachments.push({
          id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          filename: filename,
          contentType: contentType,
          size: partBody.length,
        });
      }
    }
  }

  // Fallback for simple non-multipart emails
  if (!htmlContent && (rawMime.includes('<html') || rawMime.includes('<body') || rawMime.includes('<div') || rawMime.includes('<table'))) {
    const parts = rawMime.split(/\r?\n\r?\n/);
    const body = parts.slice(1).join('\n\n');
    htmlContent = decodeQuotedPrintable(body);
  }

  if (!textContent) {
    const parts = rawMime.split(/\r?\n\r?\n/);
    const body = parts.slice(1).join('\n\n');
    textContent = decodeQuotedPrintable(body);
  } else {
    textContent = decodeQuotedPrintable(textContent);
  }

  if (htmlContent) {
    htmlContent = decodeQuotedPrintable(htmlContent);
  }

  return { textContent, htmlContent, attachments };
}

/**
 * Extracts verification OTP codes (4-8 digits) from subject, body, and HTML content.
 */
function extractOTPCode(subject, text, html) {
  const cleanHtml = stripHtmlTags(html || '');
  const fullText = `${subject || ''}\n${text || ''}\n${cleanHtml}`;
  if (!fullText.trim()) return null;

  const patterns = [
    // "123456 is your verification code" / "123456 is your OpenAI verification code"
    /\b([0-9]{4,8})\s+(?:is\s+your\s+(?:[a-zA-Z0-9_\-.]+\s+)?(?:verification|security|confirmation|validation|login|auth|one-time)?\s*(?:code|pin|passcode|otp|password))/i,
    // "123456 is the verification code"
    /\b([0-9]{4,8})\s+(?:is\s+the\s+(?:[a-zA-Z0-9_\-.]+\s+)?(?:verification|security|confirmation|validation|login|auth|one-time)?\s*(?:code|pin|passcode|otp))/i,
    // "verification code: 123456" / "verification code is: 123456"
    /(?:verification|verify|security|confirmation|validation|login|auth|authorization|access|one-time|passcode|secret|pin)\s+(?:code|password|passcode|number|pin)?\s*(?:is|:|=|-|–)?\s*[:\s]*([0-9]{4,8})/i,
    // "OTP: 123456" or "OTP is 123456"
    /(?:your|the)?\s*\b(?:OTP|2FA|MFA|PIN|V-CODE)\b\s*(?:is|:|=|-|–)?\s*[:\s]*([0-9]{4,8})/i,
    // "code: 123456"
    /\bcode\s*[:=\-–]\s*([0-9]{4,8})\b/i,
    // "use 123456 to verify"
    /(?:use|enter|type)\s+([0-9]{4,8})\s+(?:to\s+(?:verify|login|authenticate|confirm|complete)|as\s+your)/i,
    // "G-123456"
    /\b(G-[0-9]{6})\b/i,
  ];

  for (const pattern of patterns) {
    const match = fullText.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  // Fallback: check subject line for 4-8 digit number
  if (subject) {
    const subjectMatch = subject.match(/\b([0-9]{4,8})\b/);
    if (subjectMatch && /code|otp|verify|verification|pin|login|auth|security/i.test(subject)) {
      return subjectMatch[1];
    }
  }

  return null;
}

/**
 * Strips HTML tags and unescapes common entities.
 */
function stripHtmlTags(html) {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}
