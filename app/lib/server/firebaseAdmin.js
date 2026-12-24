import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const globalForFirebaseAdmin = globalThis;

function cleanEnvValue(value) {
  return (value || "").trim().replace(/^["']|["']$/g, "");
}

function getPrivateKey() {
  const raw = cleanEnvValue(process.env.FIREBASE_PRIVATE_KEY);
  return raw ? raw.replace(/\\n/g, "\n") : "";
}

export function getFirebaseAdminConfigStatus() {
  const projectId = cleanEnvValue(process.env.FIREBASE_PROJECT_ID);
  const clientEmail = cleanEnvValue(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = getPrivateKey();
  return {
    configured: Boolean(projectId && clientEmail && privateKey),
    hasProjectId: Boolean(projectId),
    hasClientEmail: Boolean(clientEmail),
    hasPrivateKey: Boolean(privateKey),
  };
}

function initFirebaseAdmin() {
  if (globalForFirebaseAdmin.__firebaseAdminApp) {
    return globalForFirebaseAdmin.__firebaseAdminApp;
  }

  const existing = getApps();
  if (existing.length > 0) {
    globalForFirebaseAdmin.__firebaseAdminApp = existing[0];
    return existing[0];
  }

  const projectId = cleanEnvValue(process.env.FIREBASE_PROJECT_ID);
  const clientEmail = cleanEnvValue(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = getPrivateKey();

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Firebase Admin SDK is not configured. Check FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local."
    );
  }

  const app = initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
    projectId,
  });

  globalForFirebaseAdmin.__firebaseAdminApp = app;
  return app;
}

export function getAdminAuth() {
  return getAuth(initFirebaseAdmin());
}

export function getAdminDb() {
  const app = initFirebaseAdmin();
  const rawDatabaseId = cleanEnvValue(process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID);
  const databaseId =
    rawDatabaseId && rawDatabaseId !== "(default)" ? rawDatabaseId : undefined;

  if (globalForFirebaseAdmin.__firebaseAdminDb) {
    return globalForFirebaseAdmin.__firebaseAdminDb;
  }

  const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  globalForFirebaseAdmin.__firebaseAdminDb = db;
  return db;
}
