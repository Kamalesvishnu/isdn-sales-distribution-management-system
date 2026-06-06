import { db } from "./firebase";
import {
    collection,
    doc,
    addDoc,
    setDoc,
    updateDoc,
    serverTimestamp,
    runTransaction,
    increment,
    Timestamp,
    deleteDoc
} from "firebase/firestore";
import { Product, Order, OrderItem, Delivery, Invoice, Notification } from "./simulation";

export const FirebaseService = {
    // Inventory & Products
    updateStock: async (rdc: string, productId: string, delta: number) => {
        if (!db) return;
        try {
            const inventoryRef = doc(db, "inventory", `${rdc}_${productId}`);
            await setDoc(inventoryRef, {
                rdc,
                productId,
                stock: increment(delta),
                updatedAt: serverTimestamp()
            }, { merge: true });
        } catch (error) {
            console.error(`Failed to update stock for ${productId} at ${rdc}:`, error);
            throw error;
        }
    },

    // Orders & Side Effects (The "Master" Workflow)
    createOrderWithSideEffects: async (orderData: Omit<Order, "id" | "status" | "date">, userId: string) => {
        if (!db) throw new Error("Firebase not initialized");

        try {
            return await runTransaction(db, async (transaction) => {
                // 1. Create a new Order ID
                const orderRef = doc(collection(db!, "orders"));
                const orderId = orderRef.id;
                const timestamp = Timestamp.now();
                const dateStr = timestamp.toDate().toISOString().split('T')[0];

                const newOrder: Order & { customerId: string } = {
                    id: orderId,
                    customer: orderData.customer,
                    customerId: userId,
                    items: orderData.items,
                    total: orderData.total,
                    status: "Pending",
                    date: dateStr,
                    rdc: orderData.rdc,
                    type: orderData.type,
                    paymentMethod: orderData.paymentMethod,
                    itemsDetail: orderData.itemsDetail
                };

                // 2. Reduce Stock for each item
                if (orderData.itemsDetail) {
                    for (const item of orderData.itemsDetail) {
                        const inventoryRef = doc(db!, "inventory", `${orderData.rdc}_${item.id}`);
                        transaction.set(inventoryRef, {
                            rdc: orderData.rdc,
                            productId: item.id,
                            stock: increment(-item.qty),
                            updatedAt: serverTimestamp()
                        }, { merge: true });
                    }
                }

                // 3. Create the Order
                transaction.set(orderRef, { ...newOrder, timestamp: serverTimestamp(), createdBy: userId });

                // 4. Create related Invoice
                const invoiceRef = doc(collection(db!, "invoices"));
                const invoice: Invoice & { customerId: string } = {
                    id: invoiceRef.id,
                    orderId: orderId,
                    customer: orderData.customer,
                    customerId: userId,
                    amount: orderData.total,
                    date: dateStr,
                    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    status: "Pending",
                    items: orderData.items
                };
                transaction.set(invoiceRef, { ...invoice, timestamp: serverTimestamp() });

                // 5. Create related Delivery
                const deliveryRef = doc(collection(db!, "deliveries"));
                const delivery: Delivery & { customerId: string } = {
                    id: deliveryRef.id,
                    orderId: orderId,
                    route: `${orderData.rdc} → Customer Hub`,
                    driver: "Unassigned",
                    status: "Departing",
                    progress: 0,
                    etd: "Pending",
                    type: orderData.type || "Standard",
                    customer: orderData.customer,
                    customerId: userId,
                    items: orderData.items
                };
                transaction.set(deliveryRef, { ...delivery, timestamp: serverTimestamp() });

                // 6. Create Notifications
                const customerNoteRef = doc(collection(db!, "notifications"));
                transaction.set(customerNoteRef, {
                    type: "order",
                    title: "Order Placed",
                    message: `Order ${orderId} has been received.`,
                    timestamp: timestamp.toDate().toISOString(),
                    read: false,
                    role: "customer",
                    userId: userId
                });

                const logisticsNoteRef = doc(collection(db!, "notifications"));
                transaction.set(logisticsNoteRef, {
                    type: "alert",
                    title: "New Order Approval",
                    message: `New order ${orderId} requires approval.`,
                    timestamp: timestamp.toDate().toISOString(),
                    read: false,
                    role: "logistics"
                });

                return newOrder;
            });
        } catch (error) {
            console.error("Order creation transaction failed:", error);
            throw error;
        }
    },

    // Notifications
    addNotification: async (note: Omit<Notification, "id" | "timestamp" | "read">) => {
        if (!db) return;
        await addDoc(collection(db, "notifications"), {
            ...note,
            timestamp: serverTimestamp(),
            read: false
        });
    },

    // Analytics Logging
    logAction: async (action: string, metadata: Record<string, unknown>, userId?: string) => {
        if (!db) return;
        try {
            await addDoc(collection(db, "systemLogs"), {
                action,
                userId: userId || "anonymous",
                metadata,
                timestamp: serverTimestamp()
            });

            // Also update a general analytics counter
            const analyticsRef = doc(db!, "analytics", "daily_stats");
            await setDoc(analyticsRef, {
                totalActions: increment(1),
                lastActionAt: serverTimestamp()
            }, { merge: true });
        } catch (e) {
            console.warn(`Analytics log failed for action ${action} (non-blocking):`, e);
        }
    },

    updateDocument: async (collectionName: string, docId: string, data: Record<string, unknown>) => {
        if (!db) return;
        try {
            await updateDoc(doc(db, collectionName, docId), data);
        } catch (error) {
            console.error(`Failed to update ${collectionName}/${docId}:`, error);
            throw error;
        }
    },

    deleteDocument: async (collectionName: string, docId: string) => {
        if (!db) return;
        try {
            await deleteDoc(doc(db, collectionName, docId));
        } catch (error) {
            console.error(`Failed to delete ${collectionName}/${docId}:`, error);
            throw error;
        }
    }
};
