# Samaksh TempMail — Custom Domain Incoming Email Setup Guide (`samakshtempmail.cyou`)

This guide explains how to connect your custom domain (**`samakshtempmail.cyou`**) so that your Samaksh TempMail application can receive live incoming emails sent to addresses like **`random123@samakshtempmail.cyou`** and process them in real-time inside user inboxes.

---

## 1. System Architecture Overview

```text
Internet Sender
     ↓
Sends email to: user123@samakshtempmail.cyou
     ↓
samakshtempmail.cyou MX Records (DNS)
     ↓
Inbound Email Delivery Provider (Cloudflare Email Routing / Mailgun / SendGrid / Postmark / Resend)
     ↓
HTTP Webhook (POST https://samaksh-tempmail.vercel.app/api/webhooks/inbound-email)
     ↓
Samaksh TempMail Inbound Controller (Server-side validation & deduplication)
     ↓
Firestore & Live In-Memory Inbox (OTP Extracted & Real-Time Sync)
```

---

## 2. Inbound Webhook Endpoint Details

- **Webhook URL**: `https://samaksh-tempmail.vercel.app/api/webhooks/inbound-email` (or `https://samakshtempmail.cyou/api/webhooks/inbound-email`)
- **HTTP Method**: `POST`
- **Content-Type**: `application/json`
- **Security Secret Header**: `x-webhook-secret: YOUR_WEBHOOK_SECRET` (or `?secret=YOUR_WEBHOOK_SECRET`)

---

## 3. Required DNS Records (`samakshtempmail.cyou`)

Configure the following DNS records in your domain registrar or DNS manager (Cloudflare, Namecheap, GoDaddy, Porkbun):

### A. MX Records (Mail Exchanger)
Depending on your chosen inbound mail delivery provider, add the MX records:

#### Option 1: Cloudflare Email Routing (Free & Built-in)
| Type | Name / Host | Value / Target | Priority |
| :--- | :--- | :--- | :--- |
| **MX** | `@` (or `samakshtempmail.cyou`) | `isaac.mx.cloudflare.net` | `10` |
| **MX** | `@` (or `samakshtempmail.cyou`) | `linda.mx.cloudflare.net` | `20` |
| **MX** | `@` (or `samakshtempmail.cyou`) | `amir.mx.cloudflare.net` | `30` |

*In Cloudflare Email Routing → Email Workers, route all catches (`*@samakshtempmail.cyou`) to HTTP Worker forwarding `POST https://samaksh-tempmail.vercel.app/api/webhooks/inbound-email`.*

#### Option 2: SendGrid Inbound Parse
| Type | Name / Host | Value / Target | Priority |
| :--- | :--- | :--- | :--- |
| **MX** | `@` (or `samakshtempmail.cyou`) | `mx.sendgrid.net` | `10` |

#### Option 3: Mailgun Inbound Routes
| Type | Name / Host | Value / Target | Priority |
| :--- | :--- | :--- | :--- |
| **MX** | `@` (or `samakshtempmail.cyou`) | `mxa.mailgun.org` | `10` |
| **MX** | `@` (or `samakshtempmail.cyou`) | `mxb.mailgun.org` | `10` |

#### Option 4: Postmark Inbound Email
| Type | Name / Host | Value / Target | Priority |
| :--- | :--- | :--- | :--- |
| **MX** | `@` (or `samakshtempmail.cyou`) | `inbound.postmarkapp.com` | `10` |

---

### B. SPF & DKIM Records (Email Authentication & Verification)

| Type | Name / Host | Value / Content |
| :--- | :--- | :--- |
| **TXT** | `@` | `v=spf1 include:_spf.mx.cloudflare.net ~all` (or provider's SPF value) |
| **TXT** | `_dmarc` | `v=DMARC1; p=none;` |

---

## 4. Vercel Environment Variables Configuration

In your Vercel Dashboard (**Project Settings > Environment Variables**), set:

```env
CUSTOM_DOMAIN=samakshtempmail.cyou
WEBHOOK_SECRET=samaksh-webhook-secret-2026
```

---

## 5. Security & Verification Features

1. **Server-Side Address Verification**: Inbound webhooks strictly validate recipient addresses against active mailboxes. Emails to expired or deleted addresses are rejected gracefully without leaking server data.
2. **Webhook Deduplication**: Webhooks track message IDs to reject duplicate delivery attempts.
3. **Automatic OTP Extraction**: Incoming message text and HTML are parsed in real time to isolate verification codes without relying on mock data.
