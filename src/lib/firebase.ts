import { FirebaseApp, initializeApp, getApps } from "firebase/app";
import {
  Firestore,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache
} from "firebase/firestore";
import { Auth, getAuth } from "firebase/auth";
import { FirebaseStorage, getStorage } from "firebase/storage";
import { Analytics, getAnalytics, isSupported } from "firebase/analytics";

// Firebase configuration from environment variables
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Global singleton trackers (survive HMR cycles)
declare global {
  var _firebaseApp: FirebaseApp | undefined;
  var _firestore: Firestore | undefined;
}

// Initialize Firebase
let app: FirebaseApp | undefined;
let db: Firestore | null = null;
let auth: Auth | null = null;
let storage: FirebaseStorage | null = null;
let analytics: Analytics | null = null;

// Only initialize if we have a valid API key
if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "undefined") {
  try {
    // 1. App Singleton
    if (!globalThis._firebaseApp) {
      const apps = getApps();
      globalThis._firebaseApp = apps.length > 0 ? apps[0] : initializeApp(firebaseConfig);
    }
    app = globalThis._firebaseApp;

    // 2. Firestore Singleton & Persistence Configuration
    if (!globalThis._firestore) {
      const isDevelopment = process.env.NODE_ENV === 'development';

      if (typeof window !== "undefined") {
        try {
          // Robust initialization with cache settings
          // Force memory cache for now to resolve critical "Unexpected State" assertions
          globalThis._firestore = initializeFirestore(app, {
            localCache: memoryLocalCache(),
            experimentalForceLongPolling: true
          });
          console.log("🔥 Firestore initialized with Memory Cache (Stability Mode)");
        } catch (e: unknown) {
          const errorMessage = e instanceof Error ? e.message : String(e);
          console.warn("Firestore initialization warning, falling back to default:", errorMessage);
          globalThis._firestore = getFirestore(app);
        }
      } else {
        // Server-side
        globalThis._firestore = getFirestore(app);
      }
    }
    db = globalThis._firestore!;

    // 3. Auth & Storage Singletons
    auth = getAuth(app);
    storage = getStorage(app);

    if (typeof window !== "undefined") {
      isSupported().then(supported => {
        if (supported && app) {
          analytics = getAnalytics(app);
        }
      });
    }

    console.log("✅ Firebase initialized (Singleton)");
  } catch (error) {
    console.error("❌ Firebase initialization failed:", error);
  }
} else {
  console.log("⚠️ Firebase not configured - running in demo mode");
}

export { app, db, auth, storage, analytics };
