"use client";

export interface Product {
    id: string;
    name: string;
    category: "Beverages" | "Cleaning" | "Snacks" | "Essentials" | "Dry Goods";
    price: number;
    image: string;
    description: string;
    stock: number; // Global stock concept for demo (initially)
}

export interface OrderItem {
    id: string;
    name: string;
    price: number;
    qty: number;
}

export interface Order {
    id: string;
    customer: string;
    items: number;
    total: number;
    status: "Pending" | "Processing" | "OutForDelivery" | "Delivered" | "Cancelled";
    date: string;
    rdc: string;
    type?: string;
    paymentMethod?: "Stripe" | "COD";
    itemsDetail?: OrderItem[];
}

export interface Delivery {
    id: string;
    orderId: string;
    route: string;
    driver: string;
    status: "On Route" | "Departing" | "Arrived" | "Delayed" | "OutForDelivery" | "Delivered";
    progress: number;
    etd: string;
    type: string;
    customer?: string;
    items?: number;
    location?: {
        lat: number;
        lng: number;
    };
}

export interface Invoice {
    id: string;
    orderId: string;
    customer: string;
    amount: number;
    date: string;
    dueDate: string;
    status: "Pending" | "Paid" | "Overdue";
    items: number;
}

export interface Notification {
    id: string;
    type: 'order' | 'delivery' | 'payment' | 'success' | 'alert' | 'info';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    role?: string;
    userId?: string;
}

export interface Inventory {
    [rdc: string]: {
        [productId: string]: number;
    };
}

// Initial Seed Data
const INITIAL_INVENTORY: Inventory = {
    "North RDC": { "P001": 1240, "P003": 850, "P005": 2000, "P006": 1500, "P008": 600, "P010": 450 },
    "South RDC": { "P001": 800, "P003": 400, "P005": 1200, "P006": 900, "P008": 300, "P010": 200 },
    "East RDC": { "P001": 500, "P003": 300, "P005": 800, "P006": 600, "P008": 200, "P010": 150 },
    "West RDC": { "P001": 1500, "P003": 950, "P005": 2200, "P006": 1800, "P008": 750, "P010": 550 },
    "Central RDC": { "P001": 2000, "P003": 1500, "P005": 3000, "P006": 2500, "P008": 1000, "P010": 800 }
};

export const INITIAL_PRODUCTS: Product[] = [
    { id: "P001", name: "Premium Beverage 500ml", category: "Beverages", price: 150, image: "drink_1", description: "Sparkling grape drink with natural flavors.", stock: 5000 },
    { id: "P003", name: "Eco Detergent 1kg", category: "Cleaning", price: 280, image: "cleaning_1", description: "Biodegradable efficient laundry powder.", stock: 3000 },
    { id: "P005", name: "Whole Wheat Biscuits", category: "Snacks", price: 120, image: "snack_1", description: "Healthy fiber-rich breakfast biscuits.", stock: 8000 },
    { id: "P006", name: "Mineral Water 1.5L", category: "Beverages", price: 90, image: "drink_2", description: "Pure mountain spring water.", stock: 6000 },
    { id: "P008", name: "Liquid Hand Wash", category: "Cleaning", price: 320, image: "cleaning_2", description: "Antibacterial moisturizing hand wash.", stock: 2500 },
    { id: "P010", name: "Fruit & Nut Mix", category: "Snacks", price: 550, image: "snack_2", description: "Premium mix of cashews, almonds and raisins.", stock: 2000 },
];

const INITIAL_ORDERS: Order[] = [
    { id: "ORD-7720", customer: "City Retailers Ltd", items: 12, total: 18500, status: "Processing", date: "2024-02-02", rdc: "North RDC", type: "Wholesale" },
    { id: "ORD-7721", customer: "Island Mart", items: 5, total: 4500, status: "Pending", date: "2024-02-03", rdc: "South RDC", type: "Retail" },
    { id: "ORD-7722", customer: "Coastal Supplies", items: 24, total: 42000, status: "OutForDelivery", date: "2024-02-01", rdc: "West RDC", type: "Bulk" },
];

const INITIAL_DELIVERIES: Delivery[] = [
    { id: "DLV-901", orderId: "ORD-7720", route: "Central RDC → North Hub", driver: "Kasun Perera", status: "On Route", progress: 65, etd: "14:30 PM", type: "Standard", customer: "City Retailers Ltd", items: 12, location: { lat: 6.9271, lng: 79.8612 } },
    { id: "DLV-902", orderId: "ORD-7722", route: "Colombo RDC → West Mall", driver: "Arjun Silva", status: "Departing", progress: 15, etd: "15:45 PM", type: "Express", customer: "Coastal Supplies", items: 24, location: { lat: 6.9319, lng: 79.8478 } },
];

const INITIAL_INVOICES: Invoice[] = [
    { id: "INV-2024-001", orderId: "ORD-7720", customer: "City Retailers Ltd", amount: 18500, date: "2024-02-02", dueDate: "2024-03-02", status: "Pending", items: 12 },
    { id: "INV-2024-002", orderId: "ORD-7721", customer: "Island Mart", amount: 4500, date: "2024-02-03", dueDate: "2024-03-03", status: "Paid", items: 5 },
];

const INITIAL_NOTIFICATIONS: Notification[] = [
    { id: "1", type: "alert", title: "Welcome to ISDN", message: "System initialized successfully.", timestamp: new Date().toISOString(), read: false, role: "admin" }
];

// Helper to get/set data
const getStore = <T>(key: string, initial: T): T => {
    if (typeof window === 'undefined') return initial;
    const stored = localStorage.getItem(`ISDN_${key}`);
    if (!stored) {
        localStorage.setItem(`ISDN_${key}`, JSON.stringify(initial));
        return initial;
    }
    return JSON.parse(stored);
};

const setStore = <T>(key: string, data: T) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`ISDN_${key}`, JSON.stringify(data));
};

// Simulation API
export const simulation = {
    // Products
    getProducts: (): Product[] => {
        // In simulation, products are static, but we return them.
        // In a real app, we might check Firestore here or in a service.
        return INITIAL_PRODUCTS;
    },

    // Inventory
    getInventory: (rdc: string): Record<string, number> => {
        const inv = getStore<Inventory>('INVENTORY', INITIAL_INVENTORY);
        return inv[rdc] || {};
    },

    updateStock: (rdc: string, productId: string, delta: number) => {
        const inv = getStore<Inventory>('INVENTORY', INITIAL_INVENTORY);
        if (!inv[rdc]) inv[rdc] = {};
        inv[rdc][productId] = (inv[rdc][productId] || 0) + delta;
        setStore('INVENTORY', inv);
    },

    // Orders
    getOrders: (): Order[] => {
        return getStore<Order[]>('ORDERS', INITIAL_ORDERS);
    },

    createOrder: (order: Omit<Order, "id" | "status" | "date">) => {
        const orders = getStore<Order[]>('ORDERS', INITIAL_ORDERS);
        const newOrder: Order = {
            ...order,
            id: `ORD-${Math.floor(Math.random() * 10000)}`,
            status: "Pending",
            date: new Date().toISOString().split('T')[0]
        };
        orders.unshift(newOrder);
        setStore('ORDERS', orders);

        // Auto-create Invoice
        simulation.createInvoice({
            orderId: newOrder.id,
            customer: newOrder.customer,
            amount: newOrder.total,
            items: newOrder.items
        });

        // Auto-notify
        simulation.addNotification({
            type: "order",
            title: "Order Placed",
            message: `Order ${newOrder.id} has been received and is pending processing.`,
            role: "customer" // Notify customer
        });
        simulation.addNotification({
            type: "alert",
            title: "New Order",
            message: `New order ${newOrder.id} from ${newOrder.customer} requires approval.`,
            role: "logistics" // Notify logistics
        });

        return newOrder;
    },

    updateOrderStatus: (orderId: string, status: Order['status']) => {
        const orders = getStore<Order[]>('ORDERS', INITIAL_ORDERS);
        const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
        setStore('ORDERS', updated);

        // Notify on status change
        simulation.addNotification({
            type: "success",
            title: "Order Updated",
            message: `Order ${orderId} is now ${status}.`,
            role: "customer"
        });
    },

    // Deliveries
    getDeliveries: (): Delivery[] => {
        return getStore<Delivery[]>('DELIVERIES', INITIAL_DELIVERIES);
    },

    createDelivery: (delivery: Omit<Delivery, "id" | "status" | "progress">) => {
        const dlvs = getStore<Delivery[]>('DELIVERIES', INITIAL_DELIVERIES);
        const newDlv: Delivery = {
            ...delivery,
            id: `DLV-${Math.floor(Math.random() * 1000)}`,
            status: "On Route",
            progress: 0
        };
        dlvs.unshift(newDlv);
        setStore('DELIVERIES', dlvs);

        simulation.addNotification({
            type: "delivery",
            title: "Driver Assigned",
            message: `Delivery ${newDlv.id} assigned to ${newDlv.driver}.`,
            role: "driver"
        });

        return newDlv;
    },

    updateDeliveryStatus: (id: string, status: Delivery['status']) => {
        const dlvs = getStore<Delivery[]>('DELIVERIES', INITIAL_DELIVERIES);
        const updated = dlvs.map(d => d.id === id ? { ...d, status, progress: status === 'Delivered' ? 100 : d.progress } : d);
        setStore('DELIVERIES', updated);
    },

    // Invoices
    getInvoices: (): Invoice[] => {
        return getStore<Invoice[]>('INVOICES', INITIAL_INVOICES);
    },

    createInvoice: (data: { orderId: string, customer: string, amount: number, items: number }) => {
        const invoices = getStore<Invoice[]>('INVOICES', INITIAL_INVOICES);
        const newInv: Invoice = {
            id: `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
            orderId: data.orderId,
            customer: data.customer,
            amount: data.amount,
            date: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +30 days
            status: "Pending",
            items: data.items
        };
        invoices.unshift(newInv);
        setStore('INVOICES', invoices);
    },

    payInvoice: (id: string) => {
        const invoices = getStore<Invoice[]>('INVOICES', INITIAL_INVOICES);
        const updated = invoices.map(inv => inv.id === id ? { ...inv, status: "Paid" as const } : inv);
        setStore('INVOICES', updated);

        simulation.addNotification({
            type: "payment",
            title: "Payment Successful",
            message: `Invoice ${id} has been paid.`,
            role: "customer"
        });
    },

    // Notifications
    getNotifications: (): Notification[] => {
        return getStore<Notification[]>('NOTIFICATIONS', INITIAL_NOTIFICATIONS);
    },

    addNotification: (note: Omit<Notification, "id" | "timestamp" | "read">) => {
        const notes = getStore<Notification[]>('NOTIFICATIONS', INITIAL_NOTIFICATIONS);
        const newNote: Notification = {
            ...note,
            id: Math.random().toString(36).substring(7),
            timestamp: new Date().toISOString(),
            read: false
        };
        notes.unshift(newNote);
        setStore('NOTIFICATIONS', notes);
    },

    markNotificationRead: (id: string) => {
        const notes = getStore<Notification[]>('NOTIFICATIONS', INITIAL_NOTIFICATIONS);
        const updated = notes.map(n => n.id === id ? { ...n, read: true } : n);
        setStore('NOTIFICATIONS', updated);
    },

    // Reset
    resetSystem: () => {
        localStorage.removeItem('ISDN_INVENTORY');
        localStorage.removeItem('ISDN_ORDERS');
        localStorage.removeItem('ISDN_DELIVERIES');
        localStorage.removeItem('ISDN_INVOICES');
        localStorage.removeItem('ISDN_NOTIFICATIONS');
        window.location.reload();
    }
};
