import crypto from 'crypto';
import { EmailDetail, EmailSummary } from '../../src/types.js';
import { tempMailStore } from '../db/store.js';
import { extractOtp } from '../utils/otpExtractor.js';
import { CreatedMailboxResult, IEmailProvider, ProviderHealthResult } from './EmailProvider.js';

export class SecMailProvider implements IEmailProvider {
  public readonly name = '1SecMail Global Engine (Real Active MX)';

  // Static list of verified 1SecMail domains that have active global MX records
  private static readonly KNOWN_DOMAINS = [
    '1secmail.com',
    '1secmail.org',
    '1secmail.net',
    'kzccv.com',
    'qiott.com',
    'wuuvo.com',
    'esiix.com',
    'brefh.com',
    'icznn.com',
    'vjuum.com',
    'laafd.com',
    'txcct.com',
  ];

  private static cachedDomains: string[] = [];
  private static lastDomainFetch: number = 0;

  public isSecMailDomain(domain: string): boolean {
    if (!domain) return false;
    const clean = domain.toLowerCase().trim();
    return SecMailProvider.KNOWN_DOMAINS.includes(clean) || clean.includes('1secmail');
  }

  public async getDomains(): Promise<string[]> {
    const now = Date.now();
    if (SecMailProvider.cachedDomains.length > 0 && now - SecMailProvider.lastDomainFetch < 300000) {
      return SecMailProvider.cachedDomains;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const res = await fetch('https://www.1secmail.com/api/v1/?action=getDomainList', {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': 'SamakshTempMail/1.0' },
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          const cleanList = list.map((d: string) => d.toLowerCase().trim()).filter(Boolean);
          SecMailProvider.cachedDomains = cleanList;
          SecMailProvider.lastDomainFetch = now;
          return cleanList;
        }
      }
    } catch {
      // Fall through to known active domains
    }

    return SecMailProvider.KNOWN_DOMAINS;
  }

  private generateRandomUsername(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 9; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  public async createMailbox(
    requestedDomain?: string,
    customUsername?: string,
    ownerId?: string
  ): Promise<CreatedMailboxResult> {
    const domains = await this.getDomains();
    const cleanReqDomain = requestedDomain?.toLowerCase().trim();
    const domain = cleanReqDomain && domains.includes(cleanReqDomain) ? cleanReqDomain : domains[0];

    let cleanUsername = customUsername
      ? customUsername.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24)
      : this.generateRandomUsername();

    if (!cleanUsername) {
      cleanUsername = this.generateRandomUsername();
    }

    const address = `${cleanUsername}@${domain}`;

    if (customUsername && tempMailStore.isAddressClaimedByOther(address, ownerId)) {
      throw new Error('This email address is already claimed by another user. Please choose a different username.');
    }

    const id = `sec_${cleanUsername}_${domain.replace(/\./g, '_')}`;
    const token = `sec_token_${cleanUsername}_at_${domain}`;

    return {
      id,
      address,
      token,
      domain,
      username: cleanUsername,
      createdAt: Date.now(),
      expiresAt: null,
    };
  }

  public async getMessages(token: string, mailboxId: string): Promise<EmailSummary[]> {
    const parsed = this.parseToken(token, mailboxId);
    if (!parsed) return [];

    const { login, domain } = parsed;
    const url = `https://www.1secmail.com/api/v1/?action=getMessages&login=${encodeURIComponent(login)}&domain=${encodeURIComponent(domain)}`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': 'SamakshTempMail/1.0' },
      });
      clearTimeout(timeoutId);

      if (!res.ok) return [];

      const rawMessages: any[] = await res.json();
      if (!Array.isArray(rawMessages)) return [];

      const summaries: EmailSummary[] = rawMessages.map((m) => {
        const senderAddress = m.from || 'unknown@sender.com';
        const senderName = senderAddress.split('@')[0];
        const subject = m.subject || '(No Subject)';
        const detectedOtp = extractOtp(subject, '', []);

        // Parse date
        let receivedTimestamp = Date.now();
        if (m.date) {
          const parsedTime = Date.parse(m.date.replace(' ', 'T') + 'Z');
          if (!isNaN(parsedTime)) {
            receivedTimestamp = parsedTime;
          }
        }

        return {
          id: `sec_msg_${m.id}_${login}_${domain.replace(/\./g, '_')}`,
          from: { address: senderAddress, name: senderName },
          to: [{ address: `${login}@${domain}`, name: `${login}@${domain}` }],
          subject,
          intro: subject,
          seen: false,
          isDeleted: false,
          hasAttachments: false,
          size: 1024,
          createdAt: m.date || new Date().toISOString(),
          receivedAtTimestamp: receivedTimestamp,
          detectedOtp,
        };
      });

      return summaries;
    } catch (err) {
      console.warn('[SecMailProvider] getMessages warning:', err);
      return [];
    }
  }

  public async getMessage(token: string, messageId: string): Promise<EmailDetail> {
    const parsed = this.parseMessageId(messageId, token);
    if (!parsed) {
      throw new Error('Invalid message ID format for 1SecMail');
    }

    const { rawId, login, domain } = parsed;
    const url = `https://www.1secmail.com/api/v1/?action=readMessage&login=${encodeURIComponent(login)}&domain=${encodeURIComponent(domain)}&id=${encodeURIComponent(rawId)}`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': 'SamakshTempMail/1.0' },
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Failed to fetch message body from 1SecMail: HTTP ${res.status}`);
      }

      const data = await res.json();
      const text = data.textBody || data.body || '';
      const html = data.htmlBody ? [data.htmlBody] : (data.body ? [data.body] : []);
      const subject = data.subject || '(No Subject)';
      const detectedOtp = extractOtp(subject, text, html);

      const attachments = Array.isArray(data.attachments)
        ? data.attachments.map((att: any) => ({
            id: att.filename || crypto.randomUUID(),
            filename: att.filename || 'attachment',
            contentType: att.contentType || 'application/octet-stream',
            disposition: 'attachment',
            transferEncoding: '',
            related: false,
            size: att.size || 0,
            downloadUrl: `https://www.1secmail.com/api/v1/?action=download&login=${encodeURIComponent(login)}&domain=${encodeURIComponent(domain)}&id=${encodeURIComponent(rawId)}&file=${encodeURIComponent(att.filename)}`,
          }))
        : [];

      return {
        id: messageId,
        from: {
          address: data.from || 'unknown@sender.com',
          name: (data.from || '').split('@')[0] || 'Unknown Sender',
        },
        to: [{ address: `${login}@${domain}`, name: `${login}@${domain}` }],
        subject,
        intro: text.slice(0, 150) || subject,
        seen: true,
        isDeleted: false,
        hasAttachments: attachments.length > 0,
        size: text.length + (data.htmlBody ? data.htmlBody.length : 0),
        createdAt: data.date || new Date().toISOString(),
        receivedAtTimestamp: Date.now(),
        detectedOtp,
        text,
        html,
        attachments,
      };
    } catch (err: any) {
      throw new Error(`Could not load email body from 1SecMail: ${err?.message || err}`);
    }
  }

  public async deleteMessage(_token: string, _messageId: string): Promise<boolean> {
    // 1SecMail messages are ephemeral and auto-expire
    return true;
  }

  public async getProviderHealth(): Promise<ProviderHealthResult> {
    const start = Date.now();
    const domains = await this.getDomains();
    return {
      name: this.name,
      online: domains.length > 0,
      latencyMs: Date.now() - start,
      domains,
    };
  }

  private parseToken(token: string, mailboxId: string): { login: string; domain: string } | null {
    if (token.startsWith('sec_token_')) {
      const parts = token.replace('sec_token_', '').split('_at_');
      if (parts.length === 2) {
        return { login: parts[0], domain: parts[1] };
      }
    }

    if (mailboxId.startsWith('sec_')) {
      const parts = mailboxId.replace('sec_', '').split('_');
      if (parts.length >= 2) {
        const login = parts[0];
        const domain = parts.slice(1).join('.');
        return { login, domain };
      }
    }

    return null;
  }

  private parseMessageId(
    messageId: string,
    token: string
  ): { rawId: string; login: string; domain: string } | null {
    if (messageId.startsWith('sec_msg_')) {
      const parts = messageId.replace('sec_msg_', '').split('_');
      if (parts.length >= 3) {
        const rawId = parts[0];
        const login = parts[1];
        const domain = parts.slice(2).join('.');
        return { rawId, login, domain };
      }
    }

    const tokenParsed = this.parseToken(token, '');
    if (tokenParsed) {
      const rawId = messageId.replace(/^sec_msg_/, '').split('_')[0];
      return { rawId, login: tokenParsed.login, domain: tokenParsed.domain };
    }

    return null;
  }
}
