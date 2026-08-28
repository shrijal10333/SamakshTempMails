import { AdminStats, CreateMailboxResponse, EmailDetail, EmailSummary, GetDomainsResponse, GetMessageResponse, GetMessagesResponse, MailboxInfo, MailboxRecord } from '../types.js';

const STORAGE_KEY = 'samaksh_tempmail_current_mailbox';
const HISTORY_KEY = 'samaksh_tempmail_history';
const SESSION_KEY = 'samaksh_client_session_id';

function getOrCreateClientSession(): string {
  try {
    let session = localStorage.getItem(SESSION_KEY);
    if (!session) {
      session = 'sess_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
      localStorage.setItem(SESSION_KEY, session);
    }
    return session;
  } catch {
    return 'sess_fallback_' + Date.now();
  }
}

export const api = {
  // Store current active mailbox locally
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
        // Also archive into persistent history
        this.addToHistory({
          id: mailbox.id,
          userId: 'guest',
          address: mailbox.address,
          domain: mailbox.domain,
          username: mailbox.username,
          token: mailbox.token,
          transferKey: mailbox.transferKey,
          messagesCount: 0,
          status: 'active',
          createdAt: new Date(mailbox.createdAt || Date.now()).toISOString(),
          expiresAt: mailbox.expiresAt ? new Date(mailbox.expiresAt).toISOString() : undefined,
        });
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to save mailbox to localStorage', e);
    }
  },

  // Persistent Mailbox History for All Generated Emails
  getHistory(): MailboxRecord[] {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed: MailboxRecord[] = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  addToHistory(record: MailboxRecord) {
    try {
      const existing = this.getHistory();
      // Avoid duplicate IDs or duplicate addresses
      const filtered = existing.filter((item) => item.id !== record.id && item.address.toLowerCase() !== record.address.toLowerCase());
      const updated = [record, ...filtered];
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated.slice(0, 100)));
    } catch (e) {
      console.error('Failed to add to history', e);
    }
  },

  deleteFromHistory(id: string) {
    try {
      const existing = this.getHistory();
      const updated = existing.filter((item) => item.id !== id && item.address !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to delete from history', e);
    }
  },

  clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (e) {
      console.error('Failed to clear history', e);
    }
  },

  async getDomains(): Promise<string[]> {
    const FALLBACK_DOMAINS = [
      'samakshtempmail.cyou',
      'emalupe.com',
      'getnada.com',
      'inboxbear.com',
      'getairmail.com',
      'dropjar.com',
      'robot-mail.com',
      'fivermail.com',
      'getmule.com',
      'chapsmail.com',
      'givmail.com',
    ];

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const res = await fetch('/api/domains', {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data: GetDomainsResponse = await res.json();
        if (data.success && Array.isArray(data.domains) && data.domains.length > 0) {
          return data.domains;
        }
      }
    } catch (e) {
      console.warn('Backend /api/domains failed or timed out, using fallback domains:', e);
    }

    return FALLBACK_DOMAINS;
  },

  async createMailbox(options?: { domain?: string; customUsername?: string; userId?: string }): Promise<MailboxInfo> {
    const clientSession = getOrCreateClientSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-client-session': clientSession,
    };
    if (options?.userId) {
      headers['x-user-id'] = options.userId;
    }

    const res = await fetch('/api/mailbox', {
      method: 'POST',
      headers,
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
    if (!mailbox || !mailbox.id) {
      return [];
    }

    const clientSession = getOrCreateClientSession();
    try {
      const res = await fetch(`/api/mailbox/${encodeURIComponent(mailbox.id)}/messages`, {
        headers: {
          Authorization: `Bearer ${mailbox.token || ''}`,
          'x-client-session': clientSession,
        },
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 404) {
          throw new Error('SESSION_EXPIRED');
        }
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Failed to fetch messages (${res.status})`);
      }

      const data: GetMessagesResponse = await res.json().catch(() => ({ success: false }));
      if (!data.success || !Array.isArray(data.messages)) {
        if (data.error?.includes('expired') || data.error?.includes('authorization')) {
          throw new Error('SESSION_EXPIRED');
        }
        throw new Error(data.error || 'Failed to fetch messages');
      }

      return data.messages;
    } catch (err: any) {
      if (err?.message === 'SESSION_EXPIRED') {
        throw err;
      }
      // If it's a network error (e.g. offline, server restart), gracefully log and return empty list instead of crashing
      if (err?.name === 'TypeError' && String(err?.message).toLowerCase().includes('fetch')) {
        console.debug('[API] Transient network fetch drop, will retry:', err.message);
        return [];
      }
      throw err;
    }
  },

  async getMessage(mailbox: MailboxInfo, messageId: string): Promise<EmailDetail> {
    if (!mailbox || !mailbox.id || !messageId) {
      throw new Error('Invalid mailbox or message request');
    }

    const clientSession = getOrCreateClientSession();
    const res = await fetch(`/api/mailbox/${encodeURIComponent(mailbox.id)}/messages/${encodeURIComponent(messageId)}`, {
      headers: {
        Authorization: `Bearer ${mailbox.token || ''}`,
        'x-client-session': clientSession,
      },
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `Failed to fetch email detail (${res.status})`);
    }

    const data: GetMessageResponse = await res.json().catch(() => ({ success: false }));
    if (!data.success || !data.message) {
      throw new Error(data.error || 'Failed to fetch email detail');
    }

    return data.message;
  },

  async deleteMessage(mailbox: MailboxInfo, messageId: string): Promise<boolean> {
    if (!mailbox || !mailbox.id || !messageId) {
      return false;
    }

    try {
      const res = await fetch(`/api/mailbox/${encodeURIComponent(mailbox.id)}/messages/${encodeURIComponent(messageId)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${mailbox.token || ''}`,
        },
      });

      const data = await res.json().catch(() => ({ success: false }));
      return Boolean(data.success);
    } catch {
      return false;
    }
  },

  async restoreMailbox(options: { address: string; accessKey?: string; userId?: string }): Promise<MailboxInfo> {
    const clientSession = getOrCreateClientSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-client-session': clientSession,
    };
    if (options?.userId) {
      headers['x-user-id'] = options.userId;
    }

    const res = await fetch('/api/mailbox/restore', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        address: options.address.trim(),
        accessKey: options.accessKey?.trim() || undefined,
        userId: options.userId,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success || !data.mailbox) {
      throw new Error(data.error || 'Failed to restore or transfer this email address.');
    }

    this.saveMailbox(data.mailbox);
    return data.mailbox;
  },

  async releaseMailbox(mailboxIdOrAddress: string, userId?: string): Promise<{ success: boolean; message: string }> {
    const clientSession = getOrCreateClientSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-client-session': clientSession,
    };
    if (userId) {
      headers['x-user-id'] = userId;
    }

    const res = await fetch('/api/mailbox/release', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        address: mailboxIdOrAddress.includes('@') ? mailboxIdOrAddress : undefined,
        mailboxId: !mailboxIdOrAddress.includes('@') ? mailboxIdOrAddress : undefined,
        userId,
      }),
    });

    const data = await res.json().catch(() => ({ success: false, message: 'Release failed' }));
    return data;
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

