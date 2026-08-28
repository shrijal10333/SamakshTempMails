import crypto from 'crypto';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { tempMailStore } from './server/db/store.js';
import { getEmailProvider } from './server/providers/index.js';
import { decodeQuotedPrintable, parseRawMimeEmail } from './server/utils/mimeDecoder.js';
import { extractOtp } from './server/utils/otpExtractor.js';
import { rateLimiter } from './server/utils/rateLimiter.js';
import {
  AdminStats,
  CreateMailboxResponse,
  EmailDetail,
  GetDomainsResponse,
  GetMessageResponse,
  GetMessagesResponse,
} from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Robust email address extractor: handles strings, arrays, objects, angle brackets
 */
function extractEmailAddress(val: any): string {
  if (!val) return '';
  if (Array.isArray(val)) {
    for (const item of val) {
      const extracted = extractEmailAddress(item);
      if (extracted) return extracted;
    }
    return '';
  }
  if (typeof val === 'object' && val !== null) {
    return extractEmailAddress(val.address || val.email || val.value || val.text || '');
  }
  if (typeof val === 'string') {
    const angleMatch = val.match(/<([^>]+)>/);
    if (angleMatch) return angleMatch[1].trim().toLowerCase();
    const emailMatch = val.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) return emailMatch[0].trim().toLowerCase();
    return val.trim().toLowerCase();
  }
  return String(val).trim().toLowerCase();
}

/**
 * Robust sender extractor
 */
function extractSender(val: any): { address: string; name: string } {
  if (!val) return { address: 'unknown@sender.com', name: 'Unknown Sender' };
  if (Array.isArray(val) && val.length > 0) {
    return extractSender(val[0]);
  }
  if (typeof val === 'object' && val !== null) {
    const address = extractEmailAddress(val.address || val.email || val.value || '');
    const name = val.name || val.displayName || address || 'Unknown Sender';
    return { address: address || 'unknown@sender.com', name };
  }
  if (typeof val === 'string') {
    const match = val.match(/^(.*?)\s*<([^>]+)>/);
    if (match) {
      const name = match[1].trim().replace(/^"|"$/g, '') || match[2].trim();
      const address = extractEmailAddress(match[2]);
      return { address: address || 'unknown@sender.com', name };
    }
    const address = extractEmailAddress(val);
    return { address: address || 'unknown@sender.com', name: address || 'Unknown Sender' };
  }
  return { address: 'unknown@sender.com', name: 'Unknown Sender' };
}

// Helper to parse multi-provider inbound email payloads (Cloudflare Email Worker / Postmark / SendGrid / Mailgun)
function parseInboundWebhookPayload(body: any, headers: any): {
  webhookId: string;
  recipientAddress: string;
  senderAddress: string;
  senderName: string;
  subject: string;
  text: string;
  html: string;
  rawMime?: string;
  attachments: any[];
} {
  const recipientRaw =
    body.to ||
    body.recipient ||
    body.To ||
    body.recipientAddress ||
    body['to-envelope'] ||
    body['envelope[to]'] ||
    (body.Envelope ? body.Envelope.to : null) ||
    body.to_email ||
    '';

  const recipientAddress = extractEmailAddress(recipientRaw);

  const senderRaw =
    body.from ||
    body.sender ||
    body.From ||
    body['stripped-from'] ||
    body.from_email ||
    (body.Envelope ? body.Envelope.from : null) ||
    'unknown@sender.com';

  const { address: senderAddress, name: senderName } = extractSender(senderRaw);

  let subject = decodeQuotedPrintable((body.subject || body.Subject || '(No Subject)').toString());
  let text = (body.text || body['stripped-text'] || body['body-plain'] || body.body || body.text_body || body.content || '').toString();
  let html = (body.html || body['stripped-html'] || body['body-html'] || body.html_body || '').toString();
  const rawMime = (body.raw || body.raw_email || body.message || body.MIME || '').toString();

  // If raw email is provided, parse through full MIME boundary parser
  if (rawMime) {
    try {
      const parsedMime = parseRawMimeEmail(rawMime);
      if (parsedMime.html && !html) html = parsedMime.html;
      if (parsedMime.text && !text) text = parsedMime.text;
    } catch (e) {
      console.warn('[Webhook] MIME parser warning on raw body:', e);
    }
  }

  // Ensure any Quoted-Printable artifacts are decoded
  if (text) text = decodeQuotedPrintable(text);
  if (html) html = decodeQuotedPrintable(html);

  const webhookId =
    body.messageId ||
    body['message-id'] ||
    body['Message-ID'] ||
    body.event_id ||
    headers['x-postmark-msg-id'] ||
    headers['x-mailgun-sid'] ||
    headers['cf-ray'] ||
    '';

  const attachments: any[] = [];
  if (Array.isArray(body.attachments)) {
    for (const att of body.attachments) {
      attachments.push({
        id: att.id || crypto.randomUUID(),
        filename: att.filename || att.name || 'attachment',
        contentType: att.contentType || att.type || 'application/octet-stream',
        disposition: att.disposition || 'attachment',
        transferEncoding: att.transferEncoding || '',
        related: Boolean(att.related),
        size: att.size || (att.content ? att.content.length : 0),
        downloadUrl: att.downloadUrl || '',
      });
    }
  }

  return {
    webhookId,
    recipientAddress,
    senderAddress,
    senderName,
    subject,
    text,
    html,
    rawMime,
    attachments,
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // CORS Middleware
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, x-user-id, x-client-session, x-webhook-secret, x-admin-secret'
    );
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    next();
  });

  // Global request counter & tracking
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      tempMailStore.recordRequest();
    }
    next();
  });

  const emailProvider = getEmailProvider();

  // 1. Health check endpoint
  app.get('/api/health', async (req: Request, res: Response) => {
    try {
      const health = await emailProvider.getProviderHealth();
      const storeStats = tempMailStore.getStats();

      res.json({
        status: health.online ? 'healthy' : 'degraded',
        timestamp: Date.now(),
        provider: {
          name: health.name,
          online: health.online,
          latencyMs: health.latencyMs,
          domainsCount: health.domains.length,
        },
        stats: {
          uptimeSeconds: storeStats.uptimeSeconds,
          activeMailboxes: storeStats.activeMailboxesCount,
          totalCreated: storeStats.totalCreatedCount,
        },
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'unhealthy',
        error: 'Health check failed',
      });
    }
  });

  // 2. Fetch available domains
  app.get('/api/domains', async (req: Request, res: Response<GetDomainsResponse>) => {
    const fallbackDomains = [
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
      const domains = await emailProvider.getDomains();
      res.json({
        success: true,
        domains: domains && domains.length > 0 ? domains : fallbackDomains,
      });
    } catch (err: any) {
      console.warn('[API] /domains error, returning fallback domains:', err?.message || err);
      res.json({
        success: true,
        domains: fallbackDomains,
      });
    }
  });

  // 3. Create Mailbox endpoint (Rate limited: max 20 creates per 5 minutes)
  app.post(
    '/api/mailbox',
    rateLimiter.middleware({
      actionName: 'create-mailbox',
      windowMs: 5 * 60 * 1000,
      maxRequests: 20,
    }),
    async (req: Request, res: Response<CreateMailboxResponse>) => {
      try {
        const { domain, customUsername } = req.body || {};
        const ownerId = (
          req.headers['x-user-id'] ||
          req.headers['x-client-session'] ||
          req.body?.userId ||
          req.ip ||
          'guest'
        ).toString();

        const result = await emailProvider.createMailbox(domain, customUsername, ownerId);

        const transferKey = tempMailStore.generateTransferKey();

        // Store mailbox metadata securely on server
        tempMailStore.saveMailbox(
          {
            id: result.id,
            address: result.address,
            domain: result.domain,
            token: result.token,
            transferKey,
            ownerId,
            createdAt: result.createdAt,
            expiresAt: result.expiresAt,
            lastActive: Date.now(),
            messageCount: 0,
          },
          ownerId
        );

        res.json({
          success: true,
          mailbox: {
            id: result.id,
            address: result.address,
            token: result.token,
            transferKey,
            createdAt: result.createdAt,
            expiresAt: result.expiresAt,
            domain: result.domain,
            username: result.username,
          },
        });
      } catch (err: any) {
        console.error('[API] createMailbox error:', err?.message || err);
        res.status(500).json({
          success: false,
          error: err?.message || 'Failed to create disposable mailbox. Please try again.',
        });
      }
    }
  );

  // 3b. Restore / Add / Transfer Existing Mailbox Endpoint
  app.post(
    '/api/mailbox/restore',
    async (req: Request, res: Response) => {
      try {
        const { address, accessKey, token } = req.body || {};
        const ownerId = (
          req.headers['x-user-id'] ||
          req.headers['x-client-session'] ||
          req.body?.userId ||
          req.ip ||
          'guest'
        ).toString();

        if (!address || typeof address !== 'string') {
          return res.status(400).json({
            success: false,
            error: 'Please provide a valid email address to restore or transfer.',
          });
        }

        const restoreResult = tempMailStore.claimOrRestoreMailbox(
          address,
          ownerId,
          accessKey || token
        );

        if (!restoreResult.success || !restoreResult.mailbox) {
          return res.status(409).json({
            success: false,
            error: restoreResult.error || 'This email address cannot be claimed right now.',
          });
        }

        const mb = restoreResult.mailbox;
        res.json({
          success: true,
          message: 'Mailbox successfully added and claimed on this account.',
          mailbox: {
            id: mb.id,
            address: mb.address,
            token: mb.token,
            transferKey: mb.transferKey,
            createdAt: mb.createdAt,
            expiresAt: mb.expiresAt,
            domain: mb.domain,
            username: mb.address.split('@')[0] || 'user',
          },
        });
      } catch (err: any) {
        console.error('[API] restoreMailbox error:', err?.message || err);
        res.status(500).json({
          success: false,
          error: err?.message || 'Failed to restore mailbox. Please try again.',
        });
      }
    }
  );

  // 3c. Release / Delete Mailbox Ownership Endpoint (allows transfer to other device)
  app.post(
    '/api/mailbox/release',
    async (req: Request, res: Response) => {
      try {
        const { mailboxId, address } = req.body || {};
        const ownerId = (
          req.headers['x-user-id'] ||
          req.headers['x-client-session'] ||
          req.body?.userId ||
          req.ip ||
          'guest'
        ).toString();

        const target = address || mailboxId;
        const releaseResult = tempMailStore.releaseAddressClaim(target, ownerId);
        res.json({
          success: true,
          message: releaseResult.message,
        });
      } catch (err: any) {
        console.error('[API] releaseMailbox error:', err?.message || err);
        res.status(500).json({
          success: false,
          error: 'Failed to release mailbox claim.',
        });
      }
    }
  );

  // 3d. Delete Mailbox by ID endpoint
  app.delete(
    '/api/mailbox/:id',
    async (req: Request, res: Response) => {
      try {
        const mailboxId = req.params.id;
        const ownerId = (
          req.headers['x-user-id'] ||
          req.headers['x-client-session'] ||
          req.ip ||
          'guest'
        ).toString();

        tempMailStore.deleteMailbox(mailboxId, ownerId);
        res.json({
          success: true,
          message: 'Mailbox deleted and unlocked for transfer.',
        });
      } catch (err: any) {
        console.error('[API] deleteMailbox error:', err?.message || err);
        res.status(500).json({
          success: false,
          error: 'Failed to delete mailbox.',
        });
      }
    }
  );

  // 4. Get messages in mailbox (Rate limited: max 80 refreshes per minute)
  app.get(
    '/api/mailbox/:id/messages',
    rateLimiter.middleware({
      actionName: 'fetch-inbox',
      windowMs: 60 * 1000,
      maxRequests: 80,
    }),
    async (req: Request, res: Response<GetMessagesResponse>) => {
      try {
        const mailboxId = req.params.id;
        const authHeader = req.headers.authorization;
        const clientToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : '';

        let storedRecord = tempMailStore.getMailbox(mailboxId);
        let token = clientToken || storedRecord?.token;

        // For custom domain mailboxes, auto-provision session if missing from memory
        if (
          !storedRecord &&
          (mailboxId.startsWith('cb_') || clientToken.startsWith('cd_token_') || mailboxId.includes('@'))
        ) {
          const address = mailboxId.includes('@')
            ? mailboxId
            : `${mailboxId.replace(/^cb_/, '').split('_')[0]}@${process.env.CUSTOM_DOMAIN || 'samakshtempmail.cyou'}`;
          storedRecord = tempMailStore.getOrCreateMailboxByAddress(address);
          token = token || storedRecord.token;
        }

        if (!token && (mailboxId.startsWith('nada_') || clientToken.startsWith('nada_token_'))) {
          const cleanMb = mailboxId.replace('nada_', '');
          const parts = cleanMb.split('_');
          const login = parts[0] || 'user';
          const dom = parts.slice(1).join('.') || 'getnada.com';
          token = clientToken || `nada_token_${login}_at_${dom}`;
        }

        if (!token) {
          return res.status(401).json({
            success: false,
            error: 'Missing or expired mailbox authorization session.',
          });
        }

        const messages = await emailProvider.getMessages(token, mailboxId);

        // Update counts & metrics
        tempMailStore.updateMailboxMessageCount(mailboxId, messages.length);
        for (const msg of messages) {
          if (msg.detectedOtp) {
            tempMailStore.recordOtpExtracted();
          }
        }

        res.json({
          success: true,
          messages,
        });
      } catch (err: any) {
        console.error('[API] getMessages error:', err?.message || err);
        const isAuthError = /unauthorized|expired|401|403/i.test(err?.message || '');
        res.status(isAuthError ? 401 : 500).json({
          success: false,
          error: isAuthError
            ? 'Mailbox session expired. Please generate a new email.'
            : 'Failed to fetch incoming messages.',
        });
      }
    }
  );

  // 5. Get message detail
  app.get(
    '/api/mailbox/:id/messages/:messageId',
    async (req: Request, res: Response<GetMessageResponse>) => {
      try {
        const { id: mailboxId, messageId } = req.params;
        const authHeader = req.headers.authorization;
        const clientToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : '';

        const storedRecord = tempMailStore.getMailbox(mailboxId);
        const token = clientToken || storedRecord?.token || `cd_token_${mailboxId}`;

        const messageDetail = await emailProvider.getMessage(token, messageId);

        if (messageDetail.detectedOtp) {
          tempMailStore.recordOtpExtracted();
        }

        res.json({
          success: true,
          message: messageDetail,
        });
      } catch (err: any) {
        console.error('[API] getMessageDetail error:', err?.message || err);
        res.status(500).json({
          success: false,
          error: 'Failed to retrieve email content.',
        });
      }
    }
  );

  // 6. Delete message
  app.delete(
    '/api/mailbox/:id/messages/:messageId',
    async (req: Request, res: Response) => {
      try {
        const { id: mailboxId, messageId } = req.params;
        const authHeader = req.headers.authorization;
        const clientToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : '';

        const storedRecord = tempMailStore.getMailbox(mailboxId);
        const token = clientToken || storedRecord?.token || `cd_token_${mailboxId}`;

        const deleted = await emailProvider.deleteMessage(token, messageId);

        res.json({
          success: deleted,
        });
      } catch (err: any) {
        console.error('[API] deleteMessage error:', err?.message || err);
        res.status(500).json({
          success: false,
          error: 'Failed to delete message.',
        });
      }
    }
  );

  // 7. Secure Inbound Webhook Endpoint for Custom Domain Emails (samakshtempmail.cyou)
  app.post('/api/webhooks/inbound-email', async (req: Request, res: Response) => {
    try {
      const expectedSecret = process.env.WEBHOOK_SECRET || 'samaksh-webhook-secret-2026';
      const providedSecret =
        req.headers['x-webhook-secret'] ||
        req.headers['x-postmark-token'] ||
        req.query.secret ||
        (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.substring(7) : '');

      if (process.env.WEBHOOK_SECRET && providedSecret !== expectedSecret) {
        console.warn('[Webhook] Unauthorized webhook request rejected');
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: Invalid webhook secret token',
        });
      }

      const {
        webhookId,
        recipientAddress,
        senderAddress,
        senderName,
        subject,
        text,
        html,
        attachments,
      } = parseInboundWebhookPayload(req.body, req.headers);

      if (!recipientAddress) {
        console.warn('[Webhook] Received webhook payload without recipient address');
        return res.status(400).json({
          success: false,
          error: 'Missing valid recipient address in inbound email payload',
        });
      }

      // Deduplicate processing
      if (webhookId && tempMailStore.isWebhookProcessed(webhookId)) {
        console.log(`[Webhook] Duplicate webhook skipped: ${webhookId}`);
        return res.json({
          success: true,
          message: 'Duplicate webhook payload skipped',
        });
      }

      // Auto-retrieve or provision mailbox record for the recipient address
      const matchedMailbox = tempMailStore.getOrCreateMailboxByAddress(recipientAddress);

      const cleanContent = (req.body.cleanContent || text || html || '').toString();
      const rawOtp = req.body.otp || (req.body.isOTP && req.body.otp ? req.body.otp : null);

      const detectedOtp = rawOtp
        ? { code: String(rawOtp).trim(), type: 'generic' as const, contextSnippet: 'Inbound Webhook OTP', confidence: 1.0 }
        : extractOtp(subject, cleanContent, html ? [html] : []);
      const messageId = `cd_msg_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

      const messageDetail: EmailDetail = {
        id: messageId,
        from: {
          address: senderAddress,
          name: senderName || senderAddress,
        },
        to: [{ address: recipientAddress, name: recipientAddress }],
        subject: subject || '(No Subject)',
        intro: text.slice(0, 150) || subject || '(No Body Content)',
        seen: false,
        isDeleted: false,
        hasAttachments: attachments.length > 0,
        size: text.length + html.length,
        createdAt: new Date().toISOString(),
        receivedAtTimestamp: Date.now(),
        detectedOtp,
        text,
        html: html ? [html] : [],
        attachments,
      };

      tempMailStore.saveInboundMessage(matchedMailbox.id, messageDetail, webhookId);

      console.log(
        `[Webhook] Inbound custom domain email successfully ingested for ${recipientAddress} (Subject: "${subject}", OTP: ${detectedOtp?.code || 'None'})`
      );

      res.json({
        success: true,
        messageId,
        mailboxId: matchedMailbox.id,
        recipient: recipientAddress,
        otpDetected: Boolean(detectedOtp),
        otpCode: detectedOtp?.code || null,
      });
    } catch (err: any) {
      console.error('[Webhook] Inbound email error:', err?.message || err);
      res.status(500).json({
        success: false,
        error: 'Failed to process inbound email webhook payload',
      });
    }
  });

  // 8. Protected Admin Dashboard Stats
  app.get('/api/admin/stats', async (req: Request, res: Response) => {
    const providedSecret = req.headers['x-admin-secret'] || req.query.secret;
    const expectedSecret = process.env.ADMIN_SECRET || 'samaksh-tempmail-secret-2026';

    if (!providedSecret || providedSecret !== expectedSecret) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Invalid admin credentials',
      });
    }

    try {
      const health = await emailProvider.getProviderHealth();
      const storeStats = tempMailStore.getStats();
      const rlStats = rateLimiter.getStats();

      const memory = process.memoryUsage();
      const memoryUsageMb = Math.round((memory.heapUsed / 1024 / 1024) * 10) / 10;

      const adminStats: AdminStats = {
        provider: {
          name: health.name,
          online: health.online,
          latencyMs: health.latencyMs,
          availableDomainsCount: health.domains.length,
          domains: health.domains,
          activeMailboxesCount: storeStats.activeMailboxesCount,
          totalMailboxesCreated: storeStats.totalCreatedCount,
          totalMessagesProcessed: storeStats.totalMessagesProcessed,
          totalOtpsExtracted: storeStats.totalOtpsExtracted,
          uptimeSeconds: storeStats.uptimeSeconds,
        },
        totalRequests: storeStats.totalRequests,
        rateLimitHits: rlStats.totalHits,
        activeSessions: storeStats.activeMailboxesCount,
        memoryUsageMb,
        rateLimitsSummary: {
          ipCount: rlStats.ipCount,
          blockedIps: rlStats.blockedIps,
        },
        recentMailboxes: storeStats.recentMailboxes,
      };

      res.json({
        success: true,
        stats: adminStats,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: 'Failed to calculate stats',
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Samaksh TempMail running on port ${PORT}`);
  });
}

startServer();
