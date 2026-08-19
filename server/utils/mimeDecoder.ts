/**
 * Advanced MIME & Quoted-Printable Decoder for Inbound Emails
 */

export function decodeQuotedPrintable(input: string): string {
  if (!input) return '';

  // 1. Remove soft line breaks: = followed immediately by \r\n or \n
  const unwrapped = input.replace(/=\r?\n/g, '');

  // 2. Decode hex byte sequences into Uint8Array to correctly handle multi-byte UTF-8
  const bytes: number[] = [];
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
        utf8.forEach((b) => bytes.push(b));
      }
    }
  }

  try {
    return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
  } catch {
    return unwrapped.replace(/=([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }
}

export function decodeBase64(input: string): string {
  try {
    const clean = input.replace(/\s+/g, '');
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(clean, 'base64').toString('utf-8');
    }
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

export interface ParsedMimeResult {
  text: string;
  html: string;
  attachments: Array<{
    id: string;
    filename: string;
    contentType: string;
    size: number;
    downloadUrl?: string;
  }>;
}

/**
 * Parses raw MIME email into clean text, html, and attachments
 */
export function parseRawMimeEmail(rawMime: string): ParsedMimeResult {
  if (!rawMime) {
    return { text: '', html: '', attachments: [] };
  }

  let text = '';
  let html = '';
  const attachments: ParsedMimeResult['attachments'] = [];

  // Check if rawMime has multipart boundary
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

      // Check for nested multipart boundary inside this part
      const nestedBoundaryMatch = partHeaders.match(/boundary="?([^";\r\n]+)"?/i);
      if (nestedBoundaryMatch && nestedBoundaryMatch[1]) {
        const nestedResult = parseRawMimeEmail(part);
        if (nestedResult.html && !html) html = nestedResult.html;
        if (nestedResult.text && !text) text = nestedResult.text;
        attachments.push(...nestedResult.attachments);
        continue;
      }

      // Decode encoding
      if (transferEncoding.includes('quoted-printable')) {
        partBody = decodeQuotedPrintable(partBody);
      } else if (transferEncoding.includes('base64')) {
        if (contentType.startsWith('text/')) {
          partBody = decodeBase64(partBody);
        }
      }

      if (contentType.includes('text/html')) {
        if (!html) html = partBody;
      } else if (contentType.includes('text/plain')) {
        if (!text) text = partBody;
      } else {
        // Attachment
        const filenameMatch = partHeaders.match(/filename="?([^";\r\n]+)"?/i) || partHeaders.match(/name="?([^";\r\n]+)"?/i);
        const filename = filenameMatch ? filenameMatch[1].trim() : 'attachment';
        attachments.push({
          id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          filename,
          contentType,
          size: partBody.length,
        });
      }
    }
  }

  // If no boundary or html not found, check if body is direct HTML or quoted-printable
  if (!html && (rawMime.includes('<html') || rawMime.includes('<body') || rawMime.includes('<table') || rawMime.includes('<div'))) {
    const parts = rawMime.split(/\r?\n\r?\n/);
    const bodyContent = parts.slice(1).join('\n\n');
    html = decodeQuotedPrintable(bodyContent);
  }

  if (!text) {
    const parts = rawMime.split(/\r?\n\r?\n/);
    const bodyContent = parts.slice(1).join('\n\n');
    text = decodeQuotedPrintable(bodyContent);
  } else {
    text = decodeQuotedPrintable(text);
  }

  if (html) {
    html = decodeQuotedPrintable(html);
  }

  return { text, html, attachments };
}
