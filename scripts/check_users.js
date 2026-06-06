import admin from 'firebase-admin';
import serviceAccount from '../service-account.json' with { type: "json" };
import dotenv from 'dotenv';

dotenv.config({ path: '../.env.local' });

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

async function checkUsers() {
    console.log("🔍 Checking Users in Firestore...");
    const snapshot = await db.collection('users').get();
    snapshot.forEach(doc => {
        console.log(`User: ${doc.id}, Role: ${doc.data().role}, Email: ${doc.data().email}`);
    });
}

checkUsers().catch(console.error);
