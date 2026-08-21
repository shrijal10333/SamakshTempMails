import crypto from 'crypto';
import { EmailDetail, EmailSummary } from '../../src/types.js';

export interface StoredMailboxRecord {
  id: string;
  address: string;
  domain: string;
  token: string;
  ownerId?: string;
  createdAt: number;
  expiresAt: number | null;
  lastActive: number;
  messageCount: number;
}

interface ClaimedAddressEntry {
  address: string;
  ownerId: string;
  mailboxId: string;
  claimedAt: number;
  token: string;
}

class TempMailStore {
  private mailboxes: Map<string, StoredMailboxRecord> = new Map();
  // Map address to owner claim record
  private claimedAddresses: Map<string, ClaimedAddressEntry> = new Map();
  // Store messages mapped by mailboxId, address, and username
  private customDomainMessages: Map<string, EmailDetail[]> = new Map();
  private allCustomDomainMessages: EmailDetail[] = [];
  private processedWebhookIds: Set<string> = new Set();

  private totalCreatedCount: number = 0;
  private totalMessagesProcessed: number = 0;
  private totalOtpsExtracted: number = 0;
  private totalRequests: number = 0;
  private startTime: number = Date.now();

  constructor() {
    // Run cleanup every 15 minutes to delete records older than 48h
    setInterval(() => this.cleanupExpired(), 15 * 60 * 1000);
  }

  public recordRequest() {
    this.totalRequests++;
  }

  public recordOtpExtracted() {
    this.totalOtpsExtracted++;
  }

  public recordMessageProcessed() {
    this.totalMessagesProcessed++;
  }

  /**
   * Checks if an email address is already claimed by a DIFFERENT user.
   */
  public isAddressClaimedByOther(address: string, ownerId?: string): boolean {
    if (!address) return false;
    const clean = address.trim().toLowerCase();
    const claim = this.claimedAddresses.get(clean);
    if (!claim) return false;
    // If ownerId provided and matches the claim, it's allowed for the original owner
    if (ownerId && claim.ownerId === ownerId) {
      return false;
    }
    return true;
  }

  /**
   * Returns claim entry if exists
   */
  public getClaim(address: string): ClaimedAddressEntry | undefined {
    return this.claimedAddresses.get(address.trim().toLowerCase());
  }

  public saveMailbox(mailbox: StoredMailboxRecord, ownerId?: string) {
    if (ownerId) {
      mailbox.ownerId = ownerId;
    }
    const cleanAddr = mailbox.address.toLowerCase().trim();
    this.mailboxes.set(mailbox.id, mailbox);
    // Also index by address for instant reverse lookup
    this.mailboxes.set(`addr_${cleanAddr}`, mailbox);

    // Register exclusive address claim
    const effectiveOwner = mailbox.ownerId || ownerId || 'guest_default';
    this.claimedAddresses.set(cleanAddr, {
      address: cleanAddr,
      ownerId: effectiveOwner,
      mailboxId: mailbox.id,
      claimedAt: mailbox.createdAt || Date.now(),
      token: mailbox.token,
    });

    this.totalCreatedCount++;
  }


  public getMailbox(id: string): StoredMailboxRecord | undefined {
    if (!id) return undefined;
    let record = this.mailboxes.get(id);
    if (!record && id.includes('@')) {
      record = this.mailboxes.get(`addr_${id.toLowerCase().trim()}`);
    }
    if (record) {
      record.lastActive = Date.now();
    }
    return record;
  }

  public findMailboxByAddress(address: string): StoredMailboxRecord | undefined {
    if (!address) return undefined;
    const clean = address.trim().toLowerCase();
    const direct = this.mailboxes.get(`addr_${clean}`);
    if (direct) {
      direct.lastActive = Date.now();
      return direct;
    }
    for (const mb of this.mailboxes.values()) {
      if (mb.address && mb.address.toLowerCase() === clean) {
        mb.lastActive = Date.now();
        return mb;
      }
    }
    return undefined;
  }

  /**
   * Finds existing mailbox or auto-provisions a mailbox record for incoming mail to custom domain.
   * Ensures that no inbound email to the domain is ever dropped.
   */
  public getOrCreateMailboxByAddress(address: string): StoredMailboxRecord {
    const clean = address.trim().toLowerCase();
    const existing = this.findMailboxByAddress(clean);
    if (existing) {
      return existing;
    }

    const username = clean.split('@')[0] || 'inbox';
    const domain = clean.split('@')[1] || (process.env.CUSTOM_DOMAIN || 'samakshtempmail.cyou').toLowerCase();
    const id = `cb_${username}_${Date.now()}`;
    const token = `cd_token_${id}_${crypto.randomUUID()}`;

    const newRecord: StoredMailboxRecord = {
      id,
      address: clean,
      domain,
      token,
      createdAt: Date.now(),
      expiresAt: null,
      lastActive: Date.now(),
      messageCount: 0,
    };

    this.saveMailbox(newRecord);
    return newRecord;
  }

  public isWebhookProcessed(webhookId: string): boolean {
    if (!webhookId) return false;
    return this.processedWebhookIds.has(webhookId);
  }

  public recordWebhookProcessed(webhookId: string) {
    if (!webhookId) return;
    this.processedWebhookIds.add(webhookId);
    if (this.processedWebhookIds.size > 2000) {
      const oldest = Array.from(this.processedWebhookIds).slice(0, 500);
      oldest.forEach((id) => this.processedWebhookIds.delete(id));
    }
  }

  public saveInboundMessage(mailboxId: string, message: EmailDetail, webhookId?: string) {
    if (webhookId) {
      this.recordWebhookProcessed(webhookId);
    }

    // Add to global list
    this.allCustomDomainMessages.unshift(message);
    if (this.allCustomDomainMessages.length > 1000) {
      this.allCustomDomainMessages = this.allCustomDomainMessages.slice(0, 800);
    }

    // Save under mailboxId
    const listById = this.customDomainMessages.get(mailboxId) || [];
    listById.unshift(message);
    this.customDomainMessages.set(mailboxId, listById);

    // Save under recipient address(es) and username
    for (const recipient of message.to) {
      if (recipient?.address) {
        const cleanAddr = recipient.address.toLowerCase().trim();
        const listByAddr = this.customDomainMessages.get(cleanAddr) || [];
        if (!listByAddr.some((m) => m.id === message.id)) {
          listByAddr.unshift(message);
          this.customDomainMessages.set(cleanAddr, listByAddr);
        }

        const username = cleanAddr.split('@')[0];
        if (username) {
          const listByUsername = this.customDomainMessages.get(username) || [];
          if (!listByUsername.some((m) => m.id === message.id)) {
            listByUsername.unshift(message);
            this.customDomainMessages.set(username, listByUsername);
          }
        }
      }
    }

    this.updateMailboxMessageCount(mailboxId, listById.length);
    this.recordMessageProcessed();
    if (message.detectedOtp) {
      this.recordOtpExtracted();
    }
  }

  public getCustomDomainMessages(queryKey: string): EmailSummary[] {
    if (!queryKey) return [];
    const cleanKey = queryKey.toLowerCase().trim();

    // 1. Check direct map
    const direct = this.customDomainMessages.get(cleanKey);
    const seenIds = new Set<string>();
    const results: EmailDetail[] = [];

    if (direct && direct.length > 0) {
      for (const msg of direct) {
        if (!seenIds.has(msg.id)) {
          seenIds.add(msg.id);
          results.push(msg);
        }
      }
    }

    // 2. Check if queryKey is a mailbox ID or address or username prefix
    let targetAddress = cleanKey;
    let targetUsername = cleanKey;
    if (cleanKey.startsWith('cb_')) {
      const parts = cleanKey.replace(/^cb_/, '').split('_');
      targetUsername = parts[0] || cleanKey;
    }
    if (cleanKey.includes('@')) {
      targetUsername = cleanKey.split('@')[0] || cleanKey;
    }

    // 3. Match against all stored custom domain messages
    for (const msg of this.allCustomDomainMessages) {
      if (seenIds.has(msg.id)) continue;

      const isMatch = msg.to.some((t) => {
        const addr = (t.address || '').toLowerCase().trim();
        const user = addr.split('@')[0];
        return (
          addr === targetAddress ||
          user === targetUsername ||
          (cleanKey.startsWith('cb_') && user === targetUsername)
        );
      });

      if (isMatch) {
        seenIds.add(msg.id);
        results.push(msg);
      }
    }

    return results.map((msg) => ({
      id: msg.id,
      from: msg.from,
      to: msg.to,
      subject: msg.subject,
      intro: msg.intro,
      seen: msg.seen,
      isDeleted: msg.isDeleted,
      hasAttachments: msg.hasAttachments,
      size: msg.size,
      createdAt: msg.createdAt,
      receivedAtTimestamp: msg.receivedAtTimestamp,
      detectedOtp: msg.detectedOtp,
    }));
  }

  public getCustomDomainMessageDetail(messageId: string): EmailDetail | undefined {
    for (const list of this.customDomainMessages.values()) {
      const found = list.find((m) => m.id === messageId);
      if (found) {
        found.seen = true;
        return found;
      }
    }
    const foundGlobal = this.allCustomDomainMessages.find((m) => m.id === messageId);
    if (foundGlobal) {
      foundGlobal.seen = true;
      return foundGlobal;
    }
    return undefined;
  }

  public deleteCustomDomainMessage(messageId: string): boolean {
    let deleted = false;
    for (const [key, list] of this.customDomainMessages.entries()) {
      const idx = list.findIndex((m) => m.id === messageId);
      if (idx !== -1) {
        list.splice(idx, 1);
        deleted = true;
      }
    }
    const gIdx = this.allCustomDomainMessages.findIndex((m) => m.id === messageId);
    if (gIdx !== -1) {
      this.allCustomDomainMessages.splice(gIdx, 1);
      deleted = true;
    }
    return deleted;
  }

  public updateMailboxMessageCount(id: string, count: number) {
    const record = this.getMailbox(id);
    if (record) {
      record.messageCount = count;
      record.lastActive = Date.now();
    }
  }

  public deleteMailbox(id: string) {
    this.mailboxes.delete(id);
    this.customDomainMessages.delete(id);
  }

  public getActiveMailboxesCount(): number {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    let active = 0;
    for (const record of this.mailboxes.values()) {
      if (record.lastActive > oneHourAgo) {
        active++;
      }
    }
    return active;
  }

  public getStats() {
    const recentMailboxes = Array.from(this.mailboxes.values())
      .filter((m, idx, arr) => arr.findIndex((x) => x.id === m.id) === idx)
      .slice(-20)
      .reverse()
      .map((m) => ({
        id: m.id,
        address: m.address,
        domain: m.domain,
        createdAt: m.createdAt,
        lastActive: m.lastActive,
        messageCount: m.messageCount,
      }));

    return {
      totalCreatedCount: this.totalCreatedCount,
      totalMessagesProcessed: this.totalMessagesProcessed,
      totalOtpsExtracted: this.totalOtpsExtracted,
      totalRequests: this.totalRequests,
      activeMailboxesCount: this.getActiveMailboxesCount(),
      totalStoredMailboxes: this.mailboxes.size,
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      recentMailboxes,
    };
  }

  private cleanupExpired() {
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    for (const [id, record] of this.mailboxes.entries()) {
      if (record.lastActive < cutoff || (record.expiresAt && Date.now() > record.expiresAt)) {
        this.mailboxes.delete(id);
        this.customDomainMessages.delete(id);
      }
    }
  }
}

export const tempMailStore = new TempMailStore();
