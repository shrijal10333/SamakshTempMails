/**
 * Frontend MIME & Quoted-Printable helper for clean text/HTML rendering
 */

export function decodeQuotedPrintable(input: string): string {
  if (!input) return '';

  // 1. Check if input actually contains quoted-printable artifacts (=XX or soft line breaks)
  if (!/=[0-9A-Fa-f]{2}|=\r?\n/.test(input)) {
    return input;
  }

  // 2. Remove soft line breaks: trailing = before newline
  const unwrapped = input.replace(/=\r?\n/g, '');

  // 3. Collect bytes into Uint8Array for UTF-8 decoding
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

/**
 * Cleans email HTML to ensure images and standard styles render gracefully
 */
export function prepareEmailHtml(rawHtml: string): string {
  if (!rawHtml) return '';

  let html = decodeQuotedPrintable(rawHtml);

  // Ensure images have referrerpolicy="no-referrer" so external email logos load without cross-origin blocking
  html = html.replace(/<img\s+([^>]*?)>/gi, (match, attrs) => {
    if (!attrs.includes('referrerpolicy')) {
      return `<img referrerpolicy="no-referrer" ${attrs}>`;
    }
    return match;
  });

  return html;
}
