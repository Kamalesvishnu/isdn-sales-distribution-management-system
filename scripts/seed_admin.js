import admin from 'firebase-admin';
import serviceAccount from '../service-account.json' with { type: "json" };

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const auth = admin.auth();
const db = admin.firestore();

const USERS_TO_SEED = [
    { email: "admin@isdn.com", password: "demo123", role: "admin", name: "System Admin" },
    { email: "customer@isdn.com", password: "demo123", role: "customer", name: "Retail Customer" },
    { email: "rep@isdn.com", password: "demo123", role: "rep", name: "Sales Representative" },
    { email: "clerk@isdn.com", password: "demo123", role: "clerk", name: "Inventory Clerk" },
    { email: "logistics@isdn.com", password: "demo123", role: "logistics", name: "Logistics Officer" },
    { email: "driver@isdn.com", password: "demo123", role: "driver", name: "Delivery Driver" },
    { email: "accounts@isdn.com", password: "demo123", role: "accounts", name: "Accounts Officer" }
];

async function seedUsers() {
    console.log("🚀 Starting User Seeding Process...");

    for (const user of USERS_TO_SEED) {
        let uid;
        let isNewUser = false;

        try {
            // Check if user exists
            const existingUser = await auth.getUserByEmail(user.email);
            uid = existingUser.uid;
            console.log(`ℹ️ User ${user.email} already exists. Updating details...`);
        } catch (error) {
            if (error.code === 'auth/user-not-found') {
                // Create new user
                try {
                    const newUser = await auth.createUser({
                        email: user.email,
                        password: user.password,
                        displayName: user.name,
                        emailVerified: true
                    });
                    uid = newUser.uid;
                    isNewUser = true;
                    console.log(`✅ Created new user: ${user.email}`);
                } catch (createError) {
                    console.error(`❌ Failed to create user ${user.email}:`, createError.message);
                    continue;
                }
            } else {
                console.error(`❌ Error fetching user ${user.email}:`, error.message);
                continue;
            }
        }

        if (uid) {
            try {
                // Set Custom Claims (Role)
                await auth.setCustomUserClaims(uid, { role: user.role });
                console.log(`   🔸 Set custom claim role: ${user.role}`);

                // Create/Update Firestore User Document
                const userDoc = {
                    uid: uid,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    createdAt: admin.firestore.FieldValue.serverTimestamp()
                };

                // Use set with merge: true to avoid overwriting existing fields if not intended, 
                // but requirements say "Create or update Firestore document", so set() is appropriate.
                // We will use merge: true to be safe and preserve other potential fields if they existed.
                await db.collection('users').doc(uid).set(userDoc, { merge: true });
                console.log(`   🔹 Firestore profile updated for ${user.email}`);

            } catch (innerError) {
                console.error(`❌ Failed to update role/firestore for ${user.email}:`, innerError.message);
            }
        }
    }

    console.log("\n✨ Seeding process completed.");
    process.exit(0);
}

seedUsers().catch(error => {
    console.error("❌ Fatal script error:", error);
    process.exit(1);
});
