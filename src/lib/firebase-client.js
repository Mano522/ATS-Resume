import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseConfigured() {
  return Object.values(firebaseConfig).every(Boolean);
}

export function getFirebaseAuth() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase is not configured. Copy the Firebase web app settings into .env.local and restart the app.",
    );
  }

  const app = getApps().some((candidate) => candidate.name === "resumelens-client")
    ? getApp("resumelens-client")
    : initializeApp(firebaseConfig, "resumelens-client");

  return getAuth(app);
}
