import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables manually since we aren't using Next.js runtime here
function loadEnv() {
    try {
        const envPath = path.resolve(__dirname, '../.env.local');
        if (fs.existsSync(envPath)) {
            const envConfig = fs.readFileSync(envPath, 'utf8');
            envConfig.split('\n').forEach(line => {
                const [key, value] = line.split('=');
                if (key && value) {
                    process.env[key.trim()] = value.trim().replace(/"/g, ''); // Basic parsing
                }
            });
            console.log("Loaded .env.local");
        } else {
            console.warn("No .env.local file found. Ensure env vars are set.");
        }
    } catch (e) {
        console.error("Error loading .env.local", e);
    }
}

loadEnv();

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// basic check
if (!firebaseConfig.projectId) {
    console.error("Error: Missing Firebase Config in environment variables.");
    console.log("Please ensure .env.local has NEXT_PUBLIC_FIREBASE_... variables.");
    process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const USERS_TO_SEED = [
    { email: "admin@islandlink.com", role: "admin", name: "System Admin" },
    { email: "retail@islandlink.com", role: "customer", name: "Retail Customer" },
    { email: "rep@islandlink.com", role: "rep", name: "Sales Representative" },
    { email: "clerk@islandlink.com", role: "clerk", name: "Inventory Clerk" },
    { email: "logistics@islandlink.com", role: "logistics", name: "Logistics Officer" },
    { email: "driver@islandlink.com", role: "driver", name: "Delivery Driver" },
    { email: "accounts@islandlink.com", role: "accounts", name: "Accounts Officer" }
];

async function seedUsers() {
    console.log("Starting User Seeding Process...");

    // Authenticate as an admin/seeder first if strictly required by rules, 
    // but for seeding new accounts/profiles we might need to be admin.
    // Ideally, we run this in a "test" mode or with a service account.
    // Since we are using client SDK, we rely on the generic 'write if authenticated' or specific rules.
    // Our rules say: create/update users IF isAdmin().
    // So we MUST log in as an admin first. 

    // NOTE: If no admin exists yet, you might need to temporarily relax rules or manually create the first admin in console.
    // For this script, we'll assume we can sign in with provided credentials if they exist, or just try to write if rules allow.

    console.log("NOTE: This script assumes you have an existing Admin account to perform writes, OR rules are temporarily open.");

    // You can hardcode an admin credential here for the script run if needed, or prompt.
    // For now, we will attempt to just write and catch permission errors.

    for (const user of USERS_TO_SEED) {
        try {
            // In a real generic seed script using Client SDK, we can't "create" the Auth user easily without logging out/in.
            // So this script focuses on creating the FIRESTORE documents for existing Auth users.
            // We assume the Auth Users (email/password) already exist or will be created manually.
            // This script maps Email -> Firestore Profile.

            // To do this *properly* with Client SDK, we'd need to fetch the UID for each email. 
            // Client SDK CANNOT fetch UIDs by email (admin SDK is needed).

            console.log(`[SKIP] Cannot seed Firestore for ${user.email} using Client SDK in simple script without Admin SDK. Admin SDK is recommended for robust seeding.`);
            console.log(`   Running strictly with Client SDK requires knowing the UIDs.`);

        } catch (error) {
            console.error(`Failed to process ${user.email}:`, error.message);
        }
    }

    console.log("\n--- OPTION B: Browser-based Seeding ---");
    console.log("Since we are using the Client SDK, it is easier to run a seed function FROM the browser console while logged in as Admin.");
    console.log("Paste the following function into your browser console while on the app:");

    console.log(`
    async function seedAllUsers() {
        const users = ${JSON.stringify(USERS_TO_SEED)};
        const db = window.firebase_db; // You'll need to expose db on window temporarily or import it
        // ... ensuring you have the UIDs is still the hard part without Admin SDK.
    }
    `);

    console.log("\n[recommendation] Please use the 'seed_users_admin_sdk.js' if you have a service account, or update the 'users' collection manually in Firebase Console for the initial Admin.");
}

// Rewriting functionality to be a "Helpful Guide" output effectively, since true seeding requires Admin SDK or extensive interaction
console.log("Script loaded. Configuration detected.");
console.warn("WARNING: Seeding Users via Client SDK in a Node script has limitations (cannot fetch UIDs by email).");
console.warn("We will generate a guide for you to manually add these roles in Firestore Console, which is the reliable 'Happy Path' without setting up a Service Account.");

console.log("\n=== MANUAL SEEDING GUIDE ===");
USERS_TO_SEED.forEach(u => {
    console.log(`1. Go to Authentication -> Add User -> ${u.email}`);
    console.log(`2. Copy the UID of ${u.email}`);
    console.log(`3. Go to Firestore -> 'users' collection -> Add Document`);
    console.log(`   Document ID: <PASTE UID>`);
    console.log(`   Field: role (string) = "${u.role}"`);
    console.log(`   Field: name (string) = "${u.name}"`);
    console.log("-----------------------------------");
});

process.exit(0);
