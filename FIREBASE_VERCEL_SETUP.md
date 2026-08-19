# Samaksh TempMail — Complete Production Setup Guide (Vercel & Firebase)

This document provides step-by-step instructions to configure **Samaksh TempMail** for production deployment on **Vercel** (`samaksh-tempmail.vercel.app`), **Custom Domain** (`samakshtempmail.cyou`), **Firebase Studio**, and **localhost**.

---

## 1. Firebase Authentication Setup

### A. Enable Sign-in Providers
1. Go to the [Firebase Console](https://console.firebase.google.com/) and select your project (**`samakshtempmail`**).
2. In the left navigation bar under **Build**, click **Authentication**.
3. Click the **Sign-in method** tab.
4. Enable **Email/Password**:
   - Click on **Email/Password** under Native providers.
   - Turn on the **Enable** toggle.
   - Click **Save**.
5. Enable **Google Sign-in**:
   - Click on **Google** under Native providers.
   - Turn on the **Enable** toggle.
   - Select your **Project support email** from the dropdown.
   - Click **Save**.

### B. Add Authorized Domains
Firebase Authentication blocks requests from unauthorized hosts (`auth/unauthorized-domain`).
1. In Firebase Console, navigate to **Authentication → Settings** (top tab next to *Sign-in method*).
2. Scroll down to **Authorized domains**.
3. Click **Add domain** and enter each of the following:
   - `samakshtempmail.cyou`
   - `samaksh-tempmail.vercel.app`
   - `*.vercel.app` (for Vercel preview deployments)
   - `localhost`
4. Click **Save**.

---

## 2. Vercel Deployment & Environment Variables

### A. Environment Variables in Vercel
In your Vercel Dashboard (**Project Settings → Environment Variables**), add the following:

#### Public Client Variables
```env
VITE_FIREBASE_API_KEY=AIzaSyDh-TmOizBYdIhFKt3Az3hlqwy23SgeTeg
VITE_FIREBASE_AUTH_DOMAIN=samakshtempmail.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=samakshtempmail
VITE_FIREBASE_STORAGE_BUCKET=samakshtempmail.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=180925066339
VITE_FIREBASE_APP_ID=1:180925066339:web:dce9b8825c818f70ba5c56
VITE_FIREBASE_MEASUREMENT_ID=G-1XG67NB4HK
```

#### Server-Side Secrets
```env
ADMIN_SECRET=samaksh-tempmail-secret-2026
TEMPMAIL_API_URL=https://api.mail.tm
```

---

## 3. Architecture & API Routing

- **Client Application**: Built with Vite + React 19 + TailwindCSS.
- **Serverless API Routes**: Hosted via `/api/index.ts` on Vercel Serverless Functions.
- **Rewrites (`vercel.json`)**: All `/api/*` traffic is routed to `api/index.ts`. All single-page application routes are rendered via `dist/index.html`.
- **TempMail Provider**: Proxied server-side through `server/providers/MailTmProvider.ts` to `https://api.mail.gw` and `https://api.mail.tm`. Secret credentials are never exposed to client browsers.

---

## 4. Verification Checklist

- [x] **Zero Duplicate Dependencies**: `package.json` cleaned; single `vite` devDependency.
- [x] **Safe JSON Parsing**: All API client requests validate `Content-Type: application/json` and handle non-200 / HTML responses gracefully.
- [x] **Request Timeout Protection**: All API calls utilize 12s `AbortController` timeouts.
- [x] **Firebase Auth Error Guidance**: `auth/unauthorized-domain` and `auth/operation-not-allowed` display friendly setup guidance banners.
- [x] **Vercel Serverless Integration**: `/api/index.ts` handles API routes without falling back to HTML 404 pages.
