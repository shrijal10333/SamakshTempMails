/**
 * Server-Side Firebase Admin Initialization
 * NEVER import this file into browser/client components.
 */

let adminApp: any = null;

export function getAdminApp() {
  if (typeof window !== 'undefined') {
    throw new Error('Firebase Admin SDK cannot be initialized in browser client environment');
  }

  if (!adminApp) {
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (clientEmail && privateKey) {
      try {
        // Lazy require firebase-admin if present
        const admin = require('firebase-admin');
        if (!admin.apps.length) {
          adminApp = admin.initializeApp({
            credential: admin.credential.cert({
              projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'mindful-origin-460518-h9',
              clientEmail,
              privateKey,
            }),
          });
        } else {
          adminApp = admin.apps[0];
        }
      } catch (err) {
        console.warn('[Firebase Admin] Optional firebase-admin SDK not loaded:', err);
      }
    }
  }

  return adminApp;
}
