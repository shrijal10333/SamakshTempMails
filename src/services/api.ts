import { AdminStats, CreateMailboxResponse, EmailDetail, EmailSummary, GetDomainsResponse, GetMessageResponse, GetMessagesResponse, MailboxInfo } from '../types.js';

const STORAGE_KEY = 'samaksh_tempmail_current_mailbox';

export const api = {
  // Store mailbox locally for tab reloads
  getSavedMailbox(): MailboxInfo | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  saveMailbox(mailbox: MailboxInfo | null) {
    try {
      if (mailbox) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mailbox));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to save mailbox to localStorage', e);
    }
  },

  async getDomains(): Promise<string[]> {
    const res = await fetch('/api/domains');
    if (!res.ok) {
      throw new Error(`Failed to fetch domains (${res.status})`);
    }
    const data: GetDomainsResponse = await res.json();
    if (!data.success || !data.domains) {
      throw new Error(data.error || 'Could not retrieve domains');
    }
    return data.domains;
  },

  async createMailbox(options?: { domain?: string; customUsername?: string }): Promise<MailboxInfo> {
    const res = await fetch('/api/mailbox', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(options || {}),
    });

    const data: CreateMailboxResponse = await res.json();
    if (!res.ok || !data.success || !data.mailbox) {
      throw new Error(data.error || 'Failed to create disposable email address');
    }

    this.saveMailbox(data.mailbox);
    return data.mailbox;
  },

  async getMessages(mailbox: MailboxInfo): Promise<EmailSummary[]> {
    const res = await fetch(`/api/mailbox/${encodeURIComponent(mailbox.id)}/messages`, {
      headers: {
        Authorization: `Bearer ${mailbox.token}`,
      },
    });

    const data: GetMessagesResponse = await res.json();
    if (!res.ok || !data.success || !data.messages) {
      if (res.status === 401) {
        throw new Error('SESSION_EXPIRED');
      }
      throw new Error(data.error || 'Failed to fetch messages');
    }

    return data.messages;
  },

  async getMessage(mailbox: MailboxInfo, messageId: string): Promise<EmailDetail> {
    const res = await fetch(`/api/mailbox/${encodeURIComponent(mailbox.id)}/messages/${encodeURIComponent(messageId)}`, {
      headers: {
        Authorization: `Bearer ${mailbox.token}`,
      },
    });

    const data: GetMessageResponse = await res.json();
    if (!res.ok || !data.success || !data.message) {
      throw new Error(data.error || 'Failed to fetch email detail');
    }

    return data.message;
  },

  async deleteMessage(mailbox: MailboxInfo, messageId: string): Promise<boolean> {
    const res = await fetch(`/api/mailbox/${encodeURIComponent(mailbox.id)}/messages/${encodeURIComponent(messageId)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${mailbox.token}`,
      },
    });

    const data = await res.json().catch(() => ({ success: false }));
    return Boolean(data.success);
  },

  async getAdminStats(secret?: string): Promise<AdminStats> {
    const headers: Record<string, string> = {};
    if (secret) {
      headers['x-admin-secret'] = secret;
    }
    const res = await fetch('/api/admin/stats', {
      headers,
    });

    const data = await res.json();
    if (!res.ok || !data.success || !data.stats) {
      throw new Error(data.error || 'Invalid admin credentials or request failed');
    }

    return data.stats;
  },
};
