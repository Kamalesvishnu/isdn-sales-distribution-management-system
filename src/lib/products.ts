import { db } from "@/lib/firebase";
import { collection, getDocs, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { simulation, Product } from "@/lib/simulation";

export const ProductService = {
    getAll: async (): Promise<Product[]> => {
        if (!db) return simulation.getProducts();

        try {
            const querySnapshot = await getDocs(collection(db, "products"));
            if (!querySnapshot.empty) {
                return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
            }

            // If empty, seed and retry (first time usage)
            await ProductService.seedInitialData();
            return ProductService.getAll();
        } catch (error) {
            console.warn("Firestore product fetch failed (falling back to simulation):", error);
            return simulation.getProducts();
        }
    },

    seedInitialData: async () => {
        if (!db) return;
        const products = simulation.getProducts();
        for (const prod of products) {
            await setDoc(doc(db, "products", prod.id), prod);
        }
        console.log("✅ Initial product data seeded to Firestore");

        // Seed initial inventory too
        const rdcList = ["North RDC", "South RDC", "East RDC", "West RDC", "Central RDC"];
        for (const rdc of rdcList) {
            const rdcStock = simulation.getInventory(rdc);
            for (const [prodId, stock] of Object.entries(rdcStock)) {
                await setDoc(doc(db, "inventory", `${rdc}_${prodId}`), {
                    rdc,
                    productId: prodId,
                    stock,
                    updatedAt: serverTimestamp()
                });
            }
        }
        console.log("✅ Initial inventory seeded to Firestore");
    }
};
