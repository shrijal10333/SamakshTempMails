export interface ExtractedLink {
  url: string;
  label: string;
  isAction: boolean;
  domain: string;
  category: 'verify' | 'login' | 'reset' | 'general';
}

/**
 * Extracts and classifies all actionable links and verification URLs from email HTML and text.
 */
export function extractEmailLinks(html: string = '', text: string = ''): ExtractedLink[] {
  const linksMap = new Map<string, ExtractedLink>();

  // 1. Extract from HTML anchor tags: <a ... href="..." ...>text</a>
  if (html) {
    const anchorRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match: RegExpExecArray | null;

    while ((match = anchorRegex.exec(html)) !== null) {
      const rawUrl = match[1]?.trim();
      let rawText = match[2]?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() || '';

      if (!rawUrl || rawUrl.startsWith('mailto:') || rawUrl.startsWith('javascript:') || rawUrl.startsWith('#')) {
        continue;
      }

      if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
        let domain = '';
        try {
          domain = new URL(rawUrl).hostname;
        } catch {
          domain = '';
        }

        const lowerLabel = rawText.toLowerCase();
        const lowerUrl = rawUrl.toLowerCase();

        let isAction = false;
        let category: ExtractedLink['category'] = 'general';

        if (
          lowerLabel.includes('verify') ||
          lowerLabel.includes('confirm') ||
          lowerLabel.includes('activate') ||
          lowerUrl.includes('verify') ||
          lowerUrl.includes('confirm') ||
          lowerUrl.includes('activate')
        ) {
          isAction = true;
          category = 'verify';
        } else if (
          lowerLabel.includes('login') ||
          lowerLabel.includes('sign in') ||
          lowerLabel.includes('log in') ||
          lowerUrl.includes('magic-link') ||
          lowerUrl.includes('auth')
        ) {
          isAction = true;
          category = 'login';
        } else if (
          lowerLabel.includes('password') ||
          lowerLabel.includes('reset') ||
          lowerUrl.includes('reset')
        ) {
          isAction = true;
          category = 'reset';
        }

        if (!rawText || rawText === rawUrl) {
          if (category === 'verify') rawText = 'Verify Email Address';
          else if (category === 'login') rawText = 'Login / Sign In';
          else if (category === 'reset') rawText = 'Reset Password';
          else rawText = domain || 'Open Link';
        }

        linksMap.set(rawUrl, {
          url: rawUrl,
          label: rawText,
          isAction,
          domain,
          category,
        });
      }
    }
  }

  // 2. Extract plain text URLs from text body
  if (text) {
    const urlRegex = /(https?:\/\/[^\s<>"'()]+)/gi;
    let match: RegExpExecArray | null;

    while ((match = urlRegex.exec(text)) !== null) {
      let rawUrl = match[1]?.trim();
      // Clean trailing punctuation
      rawUrl = rawUrl.replace(/[.,;:)]$/, '');

      if (!linksMap.has(rawUrl) && (rawUrl.startsWith('http://') || rawUrl.startsWith('https://'))) {
        let domain = '';
        try {
          domain = new URL(rawUrl).hostname;
        } catch {
          domain = '';
        }

        const lowerUrl = rawUrl.toLowerCase();
        let isAction = false;
        let category: ExtractedLink['category'] = 'general';
        let label = 'Open Link';

        if (lowerUrl.includes('verify') || lowerUrl.includes('confirm') || lowerUrl.includes('activate')) {
          isAction = true;
          category = 'verify';
          label = 'Confirm & Verify Account';
        } else if (lowerUrl.includes('reset') || lowerUrl.includes('password')) {
          isAction = true;
          category = 'reset';
          label = 'Reset Password';
        } else if (lowerUrl.includes('login') || lowerUrl.includes('auth') || lowerUrl.includes('signin')) {
          isAction = true;
          category = 'login';
          label = 'Sign In / Authenticate';
        } else {
          label = domain || 'View URL';
        }

        linksMap.set(rawUrl, {
          url: rawUrl,
          label,
          isAction,
          domain,
          category,
        });
      }
    }
  }

  const allLinks = Array.from(linksMap.values());
  // Sort action/verification links to top
  return allLinks.sort((a, b) => {
    if (a.isAction && !b.isAction) return -1;
    if (!a.isAction && b.isAction) return 1;
    return 0;
  });
}
