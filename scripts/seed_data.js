import admin from 'firebase-admin';
import serviceAccount from '../service-account.json' with { type: "json" };

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

// Simulation Data for Seeding
const INITIAL_PRODUCTS = [
    { id: "P001", name: "Premium Beverage 500ml", category: "Beverages", price: 150, description: "Sparkling grape drink with natural flavors.", stock: 5000 },
    { id: "P003", name: "Eco Detergent 1kg", category: "Cleaning", price: 280, description: "Biodegradable efficient laundry powder.", stock: 3000 },
    { id: "P005", name: "Whole Wheat Biscuits", category: "Snacks", price: 120, description: "Healthy fiber-rich breakfast biscuits.", stock: 8000 },
    { id: "P006", name: "Mineral Water 1.5L", category: "Beverages", price: 90, description: "Pure mountain spring water.", stock: 6000 },
    { id: "P008", name: "Liquid Hand Wash", category: "Cleaning", price: 320, description: "Antibacterial moisturizing hand wash.", stock: 2500 },
    { id: "P010", name: "Fruit & Nut Mix", category: "Snacks", price: 550, description: "Premium mix of cashews, almonds and raisins.", stock: 2000 },
];

const INITIAL_INVENTORY = {
    "North RDC": { "P001": 1240, "P003": 850, "P005": 2000, "P006": 1500, "P008": 600, "P010": 450 },
    "South RDC": { "P001": 800, "P003": 400, "P005": 1200, "P006": 900, "P008": 300, "P010": 200 },
    "East RDC": { "P001": 500, "P003": 300, "P005": 800, "P006": 600, "P008": 200, "P010": 150 },
    "West RDC": { "P001": 1500, "P003": 950, "P005": 2200, "P006": 1800, "P008": 750, "P010": 550 },
    "Central RDC": { "P001": 2000, "P003": 1500, "P005": 3000, "P006": 2500, "P008": 1000, "P010": 800 }
};

const RDC_LIST = ["North RDC", "South RDC", "East RDC", "West RDC", "Central RDC"];

async function seedProducts() {
    console.log("📦 Seeding Products...");
    for (const prod of INITIAL_PRODUCTS) {
        await db.collection('products').doc(prod.id).set(prod);
        console.log(`   ✅ Seeded: ${prod.name}`);
    }
}

async function seedInventory() {
    console.log("\n🚛 Seeding Inventory...");
    for (const rdc of RDC_LIST) {
        const stocks = INITIAL_INVENTORY[rdc];
        if (stocks) {
            for (const [prodId, stock] of Object.entries(stocks)) {
                await db.collection('inventory').doc(`${rdc}_${prodId}`).set({
                    rdc,
                    productId: prodId,
                    stock,
                    updatedAt: admin.firestore.FieldValue.serverTimestamp()
                });
            }
            console.log(`   ✅ Seeded inventory for: ${rdc}`);
        }
    }
}

const SAMPLE_ORDERS = [
    { id: "ORD-7782", total: 15400, items: 12, customerId: "demo-customer", status: "Delivered", rdc: "North RDC" },
    { id: "ORD-7783", total: 8500, items: 5, customerId: "demo-customer", status: "Processing", rdc: "South RDC" },
    { id: "ORD-7784", total: 22100, items: 18, customerId: "demo-customer", status: "Pending", rdc: "West RDC" },
    { id: "ORD-7785", total: 4300, items: 3, customerId: "demo-customer", status: "Delivered", rdc: "North RDC" },
    { id: "ORD-7786", total: 11200, items: 8, customerId: "demo-customer", status: "Shipped", rdc: "Central RDC" },
];

async function seedOrders() {
    console.log("\n📦 Seeding Dummy Orders for Analytics...");
    for (const order of SAMPLE_ORDERS) {
        await db.collection('orders').doc(order.id).set({
            ...order,
            date: new Date().toISOString().split('T')[0],
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log(`   ✅ Seeded Order: ${order.id} (Rs. ${order.total})`);
    }
}

async function updateUserStats() {
    console.log("\n👥 Updating User Stats for Dashboard...");
    const usersSnap = await db.collection('users').get();

    if (usersSnap.empty) {
        console.log("   ⚠️ No users found to update. (Run seed_admin.js first)");
        return;
    }

    const batch = db.batch();
    usersSnap.docs.forEach(doc => {
        // Ensure every user has the fields required by Admin Dashboard queries
        batch.set(doc.ref, {
            lastLogin: admin.firestore.FieldValue.serverTimestamp(),
            status: "active"
        }, { merge: true });
    });

    await batch.commit();
    console.log(`   ✅ Updated ${usersSnap.size} users with 'lastLogin' and 'status' fields.`);
}

async function runSeed() {
    try {
        await seedProducts();
        await seedInventory();
        await seedOrders();
        await updateUserStats();
        console.log("\n✨ Full Data seeding completed successfully!");
        process.exit(0);
    } catch (error) {
        console.error("\n❌ Seeding failed:", error);
        process.exit(1);
    }
}

runSeed();
