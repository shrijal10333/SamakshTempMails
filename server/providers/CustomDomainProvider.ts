import crypto from 'crypto';
import { EmailDetail, EmailSummary } from '../../src/types.js';
import { tempMailStore } from '../db/store.js';
import { CreatedMailboxResult, IEmailProvider, ProviderHealthResult } from './EmailProvider.js';
import { MailTmProvider } from './MailTmProvider.js';

export class CustomDomainProvider implements IEmailProvider {
  public readonly name = 'Samaksh Verified Engine (Cloudflare Webhook + Mail.tm MX Node)';
  private mailTmProvider: MailTmProvider;
  private customDomain: string;

  public static readonly VERIFIED_DOMAINS = [
    'samakshtempmail.cyou',
    'emalupe.com',
  ];

  constructor(customUrl?: string) {
    this.mailTmProvider = new MailTmProvider(customUrl);
    this.customDomain = (process.env.CUSTOM_DOMAIN || 'samakshtempmail.cyou').toLowerCase().trim();
  }

  public isCustomDomain(domain: string): boolean {
    if (!domain) return false;
    const clean = domain.toLowerCase().trim();
    return clean === this.customDomain || clean.includes('samakshtempmail.cyou');
  }

  public async getDomains(): Promise<string[]> {
    const list: string[] = [this.customDomain];

    try {
      const mailTmDomains = await this.mailTmProvider.getDomains();
      for (const d of mailTmDomains) {
        const clean = d.toLowerCase().trim();
        if (clean && !list.includes(clean)) {
          list.push(clean);
        }
      }
    } catch {
      if (!list.includes('emalupe.com')) {
        list.push('emalupe.com');
      }
    }

    return list;
  }

  public async createMailbox(
    requestedDomain?: string,
    customUsername?: string,
    ownerId?: string
  ): Promise<CreatedMailboxResult> {
    const targetDomain = (requestedDomain || '').toLowerCase().trim();

    // 1. Primary Custom Domain (samakshtempmail.cyou)
    if (targetDomain && this.isCustomDomain(targetDomain)) {
      let cleanUsername = customUsername
        ? customUsername.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24)
        : this.generateRandomUsername();
      if (!cleanUsername) {
        cleanUsername = this.generateRandomUsername();
      }
      const address = `${cleanUsername}@${this.customDomain}`;

      if (tempMailStore.isAddressClaimedByOther(address, ownerId)) {
        throw new Error('This email address is already claimed by another user. Please choose a different username.');
      }

      const id = `cb_${cleanUsername}_${Date.now()}`;
      const token = `cd_token_${id}_${crypto.randomUUID()}`;

      return {
        id,
        address,
        token,
        domain: this.customDomain,
        username: cleanUsername,
        createdAt: Date.now(),
        expiresAt: null,
      };
    }

    // 2. Verified Live Mail.tm Domain (emalupe.com)
    return this.mailTmProvider.createMailbox(targetDomain || 'emalupe.com', customUsername, ownerId);
  }

  public async getMessages(token: string, mailboxId: string): Promise<EmailSummary[]> {
    // 1. Custom Domain Inbound Store
    if (
      token.startsWith('cd_token_') ||
      mailboxId.startsWith('cb_') ||
      mailboxId.toLowerCase().includes(this.customDomain)
    ) {
      return tempMailStore.getCustomDomainMessages(mailboxId);
    }

    // 2. Mail.tm Engine (for emalupe.com)
    return this.mailTmProvider.getMessages(token, mailboxId);
  }

  public async getMessage(token: string, messageId: string): Promise<EmailDetail> {
    // 1. Custom Domain Inbound Store
    if (token.startsWith('cd_token_') || messageId.startsWith('cd_msg_')) {
      const detail = tempMailStore.getCustomDomainMessageDetail(messageId);
      if (!detail) {
        throw new Error('Custom domain email content not found or deleted');
      }
      return detail;
    }

    // 2. Mail.tm Engine (for emalupe.com)
    return this.mailTmProvider.getMessage(token, messageId);
  }

  public async deleteMessage(token: string, messageId: string): Promise<boolean> {
    // 1. Custom Domain Inbound Store
    if (token.startsWith('cd_token_') || messageId.startsWith('cd_msg_')) {
      return tempMailStore.deleteCustomDomainMessage(messageId);
    }

    // 2. Mail.tm Engine (for emalupe.com)
    return this.mailTmProvider.deleteMessage(token, messageId);
  }

  public async getProviderHealth(): Promise<ProviderHealthResult> {
    const domains = await this.getDomains();
    return {
      name: this.name,
      online: domains.length > 0,
      latencyMs: 20,
      domains,
      details: `Active Verified Domains: ${domains.length} (Cloudflare Custom Domain + Mail.tm MX Node)`,
    };
  }

  private generateRandomUsername(): string {
    const prefixes = ['temp', 'user', 'inbox', 'quick', 'anon', 'pass', 'code', 'mail'];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomSuffix = Math.floor(Math.random() * 899999 + 100000);
    return `${randomPrefix}${randomSuffix}`;
  }
}
