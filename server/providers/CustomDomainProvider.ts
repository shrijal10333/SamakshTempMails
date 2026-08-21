import crypto from 'crypto';
import { EmailDetail, EmailSummary } from '../../src/types.js';
import { tempMailStore } from '../db/store.js';
import { CreatedMailboxResult, IEmailProvider, ProviderHealthResult } from './EmailProvider.js';
import { MailTmProvider } from './MailTmProvider.js';

export class CustomDomainProvider implements IEmailProvider {
  public readonly name = 'Samaksh Custom Engine (samakshtempmail.cyou)';
  private mailTmProvider: MailTmProvider;
  private customDomain: string;

  constructor(customUrl?: string) {
    this.mailTmProvider = new MailTmProvider(customUrl);
    this.customDomain = (process.env.CUSTOM_DOMAIN || 'samakshtempmail.cyou').toLowerCase().trim();
  }

  public async getDomains(): Promise<string[]> {
    try {
      const publicDomains = await this.mailTmProvider.getDomains();
      return [this.customDomain, ...publicDomains.filter((d) => d.toLowerCase() !== this.customDomain)];
    } catch {
      return [this.customDomain];
    }
  }

  public async createMailbox(requestedDomain?: string, customUsername?: string, ownerId?: string): Promise<CreatedMailboxResult> {
    const targetDomain = (requestedDomain || this.customDomain).toLowerCase().trim();

    if (targetDomain === this.customDomain || targetDomain.includes('samakshtempmail')) {
      let cleanUsername = '';
      let address = '';

      if (customUsername) {
        cleanUsername = customUsername.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
        if (!cleanUsername) {
          cleanUsername = this.generateRandomUsername();
        }
        address = `${cleanUsername}@${this.customDomain}`;

        // Verify if address is already claimed by another user
        if (tempMailStore.isAddressClaimedByOther(address, ownerId)) {
          throw new Error('This email address is already claimed by another user. Please choose a different username.');
        }
      } else {
        // Generate an unclaimed random address
        for (let i = 0; i < 20; i++) {
          cleanUsername = this.generateRandomUsername();
          address = `${cleanUsername}@${this.customDomain}`;
          if (!tempMailStore.isAddressClaimedByOther(address, ownerId)) {
            break;
          }
        }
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

    // Route public pool requests to MailTmProvider engine
    return this.mailTmProvider.createMailbox(targetDomain, customUsername, ownerId);
  }


  public async getMessages(token: string, mailboxId: string): Promise<EmailSummary[]> {
    if (
      token.startsWith('cd_token_') ||
      mailboxId.startsWith('cb_') ||
      mailboxId.includes('@') ||
      mailboxId.toLowerCase().includes(this.customDomain)
    ) {
      return tempMailStore.getCustomDomainMessages(mailboxId);
    }
    return this.mailTmProvider.getMessages(token, mailboxId);
  }

  public async getMessage(token: string, messageId: string): Promise<EmailDetail> {
    if (token.startsWith('cd_token_') || messageId.startsWith('cd_msg_')) {
      const detail = tempMailStore.getCustomDomainMessageDetail(messageId);
      if (!detail) {
        throw new Error('Custom domain email content not found or deleted');
      }
      return detail;
    }
    return this.mailTmProvider.getMessage(token, messageId);
  }

  public async deleteMessage(token: string, messageId: string): Promise<boolean> {
    if (token.startsWith('cd_token_') || messageId.startsWith('cd_msg_')) {
      return tempMailStore.deleteCustomDomainMessage(messageId);
    }
    return this.mailTmProvider.deleteMessage(token, messageId);
  }

  public async getProviderHealth(): Promise<ProviderHealthResult> {
    try {
      const health = await this.mailTmProvider.getProviderHealth();
      return {
        name: this.name,
        online: true,
        latencyMs: health.latencyMs,
        domains: [this.customDomain, ...health.domains],
        details: `Custom domain (${this.customDomain}) active + Multi-node pool (${health.domains.length} live receiving domains)`,
      };
    } catch {
      return {
        name: this.name,
        online: true,
        latencyMs: 12,
        domains: [this.customDomain],
        details: `Custom domain (${this.customDomain}) active`,
      };
    }
  }

  private generateRandomUsername(): string {
    const prefixes = ['temp', 'user', 'sam', 'inbox', 'quick', 'fast', 'secure', 'anon', 'byte', 'mail'];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomHex = crypto.randomBytes(3).toString('hex');
    return `${randomPrefix}${randomHex}`;
  }
}
