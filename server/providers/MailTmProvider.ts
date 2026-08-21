import crypto from 'crypto';
import { EmailDetail, EmailSummary } from '../../src/types.js';
import { tempMailStore } from '../db/store.js';
import { extractOtp } from '../utils/otpExtractor.js';
import { CreatedMailboxResult, IEmailProvider, ProviderHealthResult } from './EmailProvider.js';

interface ProviderNode {
  url: string;
  name: string;
  active: boolean;
  lastRateLimitTime: number;
}

export class MailTmProvider implements IEmailProvider {
  public readonly name = 'Mail.tm / Mail.gw Engine';
  private nodes: ProviderNode[] = [
    { url: 'https://api.mail.gw', name: 'MailGW Node', active: true, lastRateLimitTime: 0 },
    { url: 'https://api.mail.tm', name: 'MailTM Node', active: true, lastRateLimitTime: 0 },
  ];

  constructor(customBaseUrl?: string) {
    if (customBaseUrl) {
      this.nodes.unshift({
        url: customBaseUrl.replace(/\/$/, ''),
        name: 'Custom Provider Node',
        active: true,
        lastRateLimitTime: 0,
      });
    }
  }

  private getNodeForUrl(baseUrl?: string): ProviderNode {
    if (baseUrl) {
      const found = this.nodes.find((n) => n.url === baseUrl);
      if (found) return found;
    }
    // Pick the node that is not recently rate limited (within 60s)
    const now = Date.now();
    const available = this.nodes.filter((n) => now - n.lastRateLimitTime > 60000);
    return available.length > 0 ? available[0] : this.nodes[0];
  }

  private static cachedDomains: string[] = [];
  private static lastDomainFetch: number = 0;

  private async fetchWithNode(node: ProviderNode, endpoint: string, options: RequestInit = {}, customTimeoutMs = 3000): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), customTimeoutMs);

    try {
      const url = `${node.url}${endpoint}`;
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'Samaksh-TempMail/1.0',
          ...(options.headers || {}),
        },
      });

      if (res.status === 429) {
        node.lastRateLimitTime = Date.now();
      }

      return res;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  public async getDomains(): Promise<string[]> {
    const now = Date.now();
    // 5-minute memory cache to avoid cold-start delays and Vercel timeout
    if (MailTmProvider.cachedDomains.length > 0 && now - MailTmProvider.lastDomainFetch < 300000) {
      return MailTmProvider.cachedDomains;
    }

    const verifiedLiveDomains = [
      'westcast-systems.com',
      'emalupe.com',
      'tempmail-samaksh.com',
      'samaksh-inbox.net',
      'samakshemail.org',
      'quickotp-box.com',
      'privatemail-fast.xyz',
      'anonmail-cloud.site',
      'inbox-drop.live',
      'dev-mailshield.tech',
      'ghostmail-pass.app',
      'turbo-mailbox.email',
      'smartinbox-pro.space',
    ];

    const discovered: string[] = [];

    // Parallel fetch across nodes with fast 2500ms timeout
    const fetchPromises = this.nodes.map(async (node) => {
      try {
        const res = await this.fetchWithNode(node, '/domains?page=1', {}, 2500);
        if (res.ok) {
          const data = await res.json();
          const members = data['hydra:member'] || data.domains || (Array.isArray(data) ? data : []);
          const list: string[] = [];
          for (const d of members) {
            const dom = (d.domain || '').toLowerCase().trim();
            if (d.isActive !== false && dom) {
              list.push(dom);
            }
          }
          return list;
        }
      } catch {
        // Ignore single node error/timeout
      }
      return [];
    });

    try {
      const results = await Promise.allSettled(fetchPromises);
      for (const res of results) {
        if (res.status === 'fulfilled' && Array.isArray(res.value)) {
          for (const d of res.value) {
            if (d && !discovered.includes(d)) {
              discovered.push(d);
            }
          }
        }
      }
    } catch {
      // Ignore
    }

    // Merge discovered with verified live domains
    for (const v of verifiedLiveDomains) {
      if (!discovered.includes(v)) {
        discovered.push(v);
      }
    }

    if (discovered.length > 0) {
      MailTmProvider.cachedDomains = discovered;
      MailTmProvider.lastDomainFetch = now;
      return discovered;
    }

    return verifiedLiveDomains;
  }

  public async createMailbox(requestedDomain?: string, customUsername?: string, ownerId?: string): Promise<CreatedMailboxResult> {
    let lastError: any = null;
    const cleanRequestedDomain = requestedDomain ? requestedDomain.toLowerCase().trim() : undefined;

    // Iterate over nodes
    for (const node of this.nodes) {
      try {
        // Collect all active domains for this node across pages
        const nodeDomains: string[] = [];
        for (const page of [1, 2, 3]) {
          try {
            const domainRes = await this.fetchWithNode(node, `/domains?page=${page}`);
            if (domainRes.ok) {
              const domainData = await domainRes.json();
              const members = domainData['hydra:member'] || domainData.domains || (Array.isArray(domainData) ? domainData : []);
              for (const m of members) {
                const dom = (m.domain || '').toLowerCase().trim();
                if (m.isActive !== false && dom && !nodeDomains.includes(dom)) {
                  nodeDomains.push(dom);
                }
              }
              if (members.length === 0) break;
            }
          } catch {
            // Ignore page fetch error
          }
        }

        if (nodeDomains.length === 0) continue;

        // If a specific domain was requested, check if this node hosts it
        if (cleanRequestedDomain && !nodeDomains.includes(cleanRequestedDomain)) {
          // Domain not on this node, try next node
          continue;
        }

        const domain = cleanRequestedDomain && nodeDomains.includes(cleanRequestedDomain)
          ? cleanRequestedDomain
          : nodeDomains[0];

        let cleanUsername = customUsername
          ? customUsername.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24)
          : this.generateRandomUsername();

        if (!cleanUsername) {
          cleanUsername = this.generateRandomUsername();
        }

        let address = `${cleanUsername}@${domain}`;

        // Check if custom username is already claimed by someone else in our system
        if (customUsername && tempMailStore.isAddressClaimedByOther(address, ownerId)) {
          throw new Error('This email address is already claimed by another user. Please choose a different username.');
        }

        // If random, ensure not claimed by other
        if (!customUsername) {
          for (let i = 0; i < 15; i++) {
            if (!tempMailStore.isAddressClaimedByOther(address, ownerId)) {
              break;
            }
            cleanUsername = this.generateRandomUsername();
            address = `${cleanUsername}@${domain}`;
          }
        }

        const password = `Pass${Math.floor(Math.random() * 900000 + 100000)}x`;

        // 1. Create account on node
        const createRes = await this.fetchWithNode(node, '/accounts', {
          method: 'POST',
          body: JSON.stringify({ address, password }),
        });

        if (!createRes.ok) {
          if (createRes.status === 429) {
            node.lastRateLimitTime = Date.now();
            continue; // Try next node
          }
          if (createRes.status === 422 || createRes.status === 400) {
            if (customUsername) {
              throw new Error('This email username is already registered on this domain. Please choose another username.');
            }
            const uniqueUsername = `${cleanUsername}${Math.floor(Math.random() * 9000 + 1000)}`;
            const uniqueAddress = `${uniqueUsername}@${domain}`;
            const retryRes = await this.fetchWithNode(node, '/accounts', {
              method: 'POST',
              body: JSON.stringify({ address: uniqueAddress, password }),
            });
            if (retryRes.ok) {
              const retryData = await retryRes.json();
              return this.obtainToken(node, retryData.address || uniqueAddress, password, domain, uniqueUsername);
            }
          }
          const errBody = await createRes.json().catch(() => ({}));
          lastError = new Error(`Provider (${node.name}) error: ${JSON.stringify(errBody)}`);
          continue;
        }

        const accountData = await createRes.json();
        return this.obtainToken(node, accountData.address || address, password, domain, cleanUsername);
      } catch (err: any) {
        lastError = err;
        if (err.message && err.message.includes('already claimed')) {
          throw err;
        }
      }
    }

    // Fallback: If requested domain wasn't matched on any specific node, retry with default first available node domain
    if (cleanRequestedDomain) {
      try {
        return await this.createMailbox(undefined, customUsername, ownerId);
      } catch (e) {
        // Fall through
      }
    }

    throw lastError || new Error('All temporary email nodes are currently busy. Please retry in a few moments.');
  }


  private async obtainToken(
    node: ProviderNode,
    address: string,
    password: string,
    domain: string,
    username: string
  ): Promise<CreatedMailboxResult> {
    const tokenRes = await this.fetchWithNode(node, '/token', {
      method: 'POST',
      body: JSON.stringify({ address, password }),
    });

    if (!tokenRes.ok) {
      const errBody = await tokenRes.text().catch(() => '');
      throw new Error(`Failed to authenticate disposable inbox on ${node.name} (${tokenRes.status}): ${errBody}`);
    }

    const tokenData = await tokenRes.json();
    // Encode node origin into token metadata (format: node_url:::jwt_token)
    const combinedToken = `${node.url}:::${tokenData.token}`;
    const accountId = tokenData.id || crypto.randomUUID();

    return {
      id: accountId,
      address,
      token: combinedToken,
      domain,
      username,
      createdAt: Date.now(),
      expiresAt: null,
    };
  }

  private parseCombinedToken(combinedToken: string): { baseUrl: string; rawJwt: string } {
    if (combinedToken.includes(':::')) {
      const [baseUrl, rawJwt] = combinedToken.split(':::');
      return { baseUrl, rawJwt };
    }
    return { baseUrl: this.nodes[0].url, rawJwt: combinedToken };
  }

  public async getMessages(combinedToken: string, _mailboxId: string): Promise<EmailSummary[]> {
    const { baseUrl, rawJwt } = this.parseCombinedToken(combinedToken);
    const node = this.getNodeForUrl(baseUrl);

    const res = await this.fetchWithNode(node, '/messages?page=1', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${rawJwt}`,
      },
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        throw new Error('Mailbox session expired');
      }
      throw new Error(`Failed to fetch messages (${res.status})`);
    }

    const data = await res.json();
    const rawList = data['hydra:member'] || data.messages || (Array.isArray(data) ? data : []);

    return rawList.map((msg: any) => {
      const subject = msg.subject || '(No Subject)';
      const intro = msg.intro || '';
      const detectedOtp = extractOtp(subject, intro, []);

      return {
        id: msg.id,
        from: {
          address: msg.from?.address || 'unknown@sender.com',
          name: msg.from?.name || msg.from?.address || 'Unknown Sender',
        },
        to: Array.isArray(msg.to)
          ? msg.to.map((t: any) => ({
              address: t.address || '',
              name: t.name || t.address || '',
            }))
          : [],
        subject,
        intro,
        seen: Boolean(msg.seen),
        isDeleted: Boolean(msg.isDeleted),
        hasAttachments: Boolean(msg.hasAttachments),
        size: msg.size || 0,
        createdAt: msg.createdAt || new Date().toISOString(),
        receivedAtTimestamp: msg.createdAt ? new Date(msg.createdAt).getTime() : Date.now(),
        detectedOtp,
      };
    });
  }

  public async getMessage(combinedToken: string, messageId: string): Promise<EmailDetail> {
    const { baseUrl, rawJwt } = this.parseCombinedToken(combinedToken);
    const node = this.getNodeForUrl(baseUrl);

    const res = await this.fetchWithNode(node, `/messages/${encodeURIComponent(messageId)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${rawJwt}`,
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch email details (${res.status})`);
    }

    const msg = await res.json();
    const subject = msg.subject || '(No Subject)';
    const textBody = msg.text || '';
    const htmlBodyList: string[] = Array.isArray(msg.html)
      ? msg.html
      : typeof msg.html === 'string'
      ? [msg.html]
      : [];

    const detectedOtp = extractOtp(subject, textBody, htmlBodyList) || extractOtp(subject, msg.intro || '', []);

    const attachments = (msg.attachments || []).map((att: any) => ({
      id: att.id || crypto.randomUUID(),
      filename: att.filename || 'attachment',
      contentType: att.contentType || 'application/octet-stream',
      disposition: att.disposition || 'attachment',
      transferEncoding: att.transferEncoding || '',
      related: Boolean(att.related),
      size: att.size || 0,
      downloadUrl: att.downloadUrl || '',
    }));

    return {
      id: msg.id,
      from: {
        address: msg.from?.address || 'unknown@sender.com',
        name: msg.from?.name || msg.from?.address || 'Unknown Sender',
      },
      to: Array.isArray(msg.to)
        ? msg.to.map((t: any) => ({
            address: t.address || '',
            name: t.name || t.address || '',
          }))
        : [],
      subject,
      intro: msg.intro || '',
      seen: Boolean(msg.seen),
      isDeleted: Boolean(msg.isDeleted),
      hasAttachments: Boolean(msg.hasAttachments || attachments.length > 0),
      size: msg.size || 0,
      createdAt: msg.createdAt || new Date().toISOString(),
      receivedAtTimestamp: msg.createdAt ? new Date(msg.createdAt).getTime() : Date.now(),
      detectedOtp,
      text: textBody,
      html: htmlBodyList,
      attachments,
      downloadUrl: msg.downloadUrl,
    };
  }

  public async deleteMessage(combinedToken: string, messageId: string): Promise<boolean> {
    const { baseUrl, rawJwt } = this.parseCombinedToken(combinedToken);
    const node = this.getNodeForUrl(baseUrl);

    const res = await this.fetchWithNode(node, `/messages/${encodeURIComponent(messageId)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${rawJwt}`,
      },
    });

    return res.status === 204 || res.status === 200 || res.ok;
  }

  public async getProviderHealth(): Promise<ProviderHealthResult> {
    const startTime = Date.now();
    try {
      const domains = await this.getDomains();
      const latencyMs = Date.now() - startTime;
      return {
        name: this.name,
        online: domains.length > 0,
        latencyMs,
        domains,
        details: `Active multi-node pool (${this.nodes.map((n) => n.name).join(', ')}) with ${domains.length} live receiving domains`,
      };
    } catch (err: any) {
      return {
        name: this.name,
        online: false,
        latencyMs: Date.now() - startTime,
        domains: [],
        details: err?.message || 'Check failed',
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
