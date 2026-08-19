# Samaksh TempMail — Vercel & Production Deployment Guide

This guide details how to deploy **Samaksh TempMail** to Vercel or any Node.js cloud runtime with zero configuration friction.

---

## 1. Prerequisites
- A GitHub repository containing the Samaksh TempMail code.
- A Firebase project with **Authentication** (Email/Password + Google) and **Cloud Firestore** provisioned.
- A Vercel account ([vercel.com](https://vercel.com)).

---

## 2. Import Project into Vercel
1. Log in to Vercel and click **Add New Project**.
2. Select and import your GitHub repository.
3. Keep Framework Preset as **Vite** or **Other**.
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Install Command: `npm install`

---

## 3. Configure Environment Variables in Vercel
In the Vercel project settings, navigate to **Settings > Environment Variables** and add the following:

### Client-Side Public Variables
```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:...
```

### Server-Side Secrets
```env
ADMIN_SECRET=your-secure-admin-passcode
TEMPMAIL_API_URL=https://api.mail.tm
TEMPMAIL_API_KEY=
```

---

## 4. Authorize Domains in Firebase Authentication
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project and navigate to **Build > Authentication > Settings > Authorized Domains**.
3. Add the following domains:
   - `localhost`
   - `your-project.vercel.app`
   - `*.vercel.app` (for preview deployments)
   - `yourcustomdomain.com` (if connecting a custom domain)

---

## 5. Firestore Rules Deployment
Ensure the security rules from `firestore.rules` are deployed to your Firestore instance:
```bash
firebase deploy --only firestore:rules
```

---

## 6. Verification Checklist
- [x] **Zero Global Overrides**: Native `window.fetch` is used untouched with relative `/api/*` routes.
- [x] **Server-Side API Proxy**: Mailbox generation, message retrieval, and provider communication happen through secure server routes.
- [x] **Real-time Synchronization**: Inbox auto-polling is throttled and cleans up cleanly on unmount.
- [x] **Fault-Tolerant Error Boundaries**: Every tab and modal is protected against runtime crashes with retry capability.
- [x] **Authentication & Persistence**: Full Firebase Auth and Firestore user profile/economy sync.
