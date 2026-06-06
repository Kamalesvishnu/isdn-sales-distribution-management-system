"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Package,
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    ChevronLeft,
    CheckCircle2,
    CreditCard,
    Zap,
    AlertCircle,
    Loader2,
    Search,
    Filter
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Users as UsersIcon } from "lucide-react";
import { simulation, Product } from "@/lib/simulation";
import { ProductService } from "@/lib/products";
import { CartService, CartItem } from "@/lib/cart";
import { FirebaseService } from "@/lib/firebaseService";

const CUSTOMERS = [
    { id: "C001", name: "City Retailers Ltd", type: "Retailer" },
    { id: "C002", name: "Island Mart", type: "Sub-Wholesaler" },
    { id: "C003", name: "Coastal Supplies", type: "Retailer" },
];

const CATEGORIES = ["All", "Beverages", "Cleaning", "Snacks", "Essentials"];

export default function NewOrderPage() {
    const { role, user } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [step, setStep] = useState(1);
    const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [successOrder, setSuccessOrder] = useState<any>(null);
    const [stock, setStock] = useState<Record<string, number>>({});
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [paymentMethod, setPaymentMethod] = useState<"Stripe" | "COD">("COD");
    const [showStripeMock, setShowStripeMock] = useState(false);

    // Default RDC for demo
    const DEFAULT_RDC = "North RDC";

    const router = useRouter();

    const isProxyOrder = role === "rep" || role === "admin";

    // Load Data
    useEffect(() => {
        const loadData = async () => {
            // Load Products
            const prods = await ProductService.getAll();
            setProducts(prods);

            // Load Inventory
            const currentStock = simulation.getInventory(DEFAULT_RDC);
            setStock(currentStock);

            // Load Cart
            setCart(CartService.getCart());
        };
        loadData();

        // Sync cart on updates
        const syncCart = () => setCart(CartService.getCart());
        window.addEventListener("cartUpdated", syncCart);
        return () => window.removeEventListener("cartUpdated", syncCart);
    }, []);

    const addToCart = (prod: Product) => {
        CartService.addToCart(prod);
    };

    const updateQty = (id: string, delta: number) => {
        CartService.updateQty(id, delta);
    };

    const removeFromCart = (id: string) => {
        CartService.removeFromCart(id);
    };

    const handleCheckout = async () => {
        if (isProxyOrder && !selectedCustomer) {
            alert("Please select a customer for this proxy order.");
            return;
        }

        if (paymentMethod === "Stripe" && !showStripeMock) {
            setShowStripeMock(true);
            return;
        }

        setIsProcessing(true);

        const orderTotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
        const customerName = (isProxyOrder
            ? CUSTOMERS.find(c => c.id === selectedCustomer)?.name
            : "My Retail Store") || "Valued Customer";

        const orderData = {
            customer: customerName,
            items: cart.reduce((acc, item) => acc + item.qty, 0),
            total: orderTotal,
            rdc: DEFAULT_RDC,
            type: isProxyOrder ? "proxy" : "direct",
            paymentMethod: paymentMethod,
            itemsDetail: cart
        };

        try {
            if (!user) {
                alert("You must be logged in to place an order.");
                setIsProcessing(false);
                return;
            }

            const newOrder = await FirebaseService.createOrderWithSideEffects(orderData, user.uid);

            // Log Action
            await FirebaseService.logAction("PLACE_ORDER", {
                orderId: newOrder.id,
                total: newOrder.total,
                customer: newOrder.customer,
                paymentMethod: paymentMethod
            });

            // Clear Cart
            CartService.clearCart();

            setSuccessOrder(newOrder);
            setIsProcessing(false);
            setShowStripeMock(false);
        } catch (error) {
            console.error("Order failed:", error);
            setIsProcessing(false);
            alert("Checkout failed. Check console for details.");
        }
    };

    const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === "All" || p.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    if (successOrder) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center text-black mb-4"
                >
                    <CheckCircle2 size={48} strokeWidth={3} />
                </motion.div>
                <div className="space-y-2">
                    <h1 className="text-3xl font-black tracking-tight">Order Placed Successfully!</h1>
                    <p className="text-zinc-400">Order ID: <span className="text-cyan-400 font-bold">{successOrder.id}</span></p>
                </div>
                <div className="glass-card p-6 w-full max-w-md text-left space-y-4">
                    <div className="flex justify-between border-b border-white/5 pb-4">
                        <span className="text-sm font-bold text-zinc-400">Expected Delivery</span>
                        <span className="text-sm font-black text-white">Tomorrow, 10:00 AM</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-4">
                        <span className="text-sm font-bold text-zinc-400">Invoice Generated</span>
                        <span className="text-sm font-black text-emerald-400 px-2 py-1 bg-emerald-500/10 rounded">Auto-Created</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm font-bold text-zinc-400">Total Amount</span>
                        <span className="text-xl font-black text-emerald-400">Rs. {total.toLocaleString()}</span>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => router.push("/invoices")}
                        className="px-6 py-3 bg-cyan-400/10 text-cyan-400 hover:bg-cyan-400 hover:text-black rounded-xl font-bold transition-all border border-cyan-400/20"
                    >
                        View Invoice
                    </button>
                    <button
                        onClick={() => router.push("/orders")}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all"
                    >
                        Track Order
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white transition-all">
                        <ChevronLeft size={20} />
                    </button>
                    <div className="flex flex-col gap-0.5">
                        <h2 className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Shop</h2>
                        <h1 className="text-2xl font-black tracking-tight">Product Catalogue</h1>
                    </div>
                </div>

                {isProxyOrder && (
                    <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-2xl">
                        <UsersIcon size={18} className="text-zinc-500" />
                        <select
                            className="bg-transparent text-sm font-bold text-cyan-400 outline-none cursor-pointer"
                            value={selectedCustomer || ""}
                            onChange={(e) => setSelectedCustomer(e.target.value)}
                        >
                            <option value="" disabled className="bg-[#02040a] text-zinc-500">Select Customer (Proxy Order)</option>
                            {CUSTOMERS.map(c => (
                                <option key={c.id} value={c.id} className="bg-[#02040a] text-white">
                                    {c.name} ({c.type})
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                {/* Product Catalog */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-between">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/30 transition-all text-sm font-medium"
                            />
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 custom-scrollbar">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-cyan-400 text-black shadow-lg shadow-cyan-400/20' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {filteredProducts.map((prod) => {
                            const currentStock = stock[prod.id] || 0;
                            const inCart = cart.find(c => c.id === prod.id)?.qty || 0;
                            const available = currentStock - inCart;

                            return (
                                <motion.div
                                    key={prod.id}
                                    whileHover={{ y: -5 }}
                                    className="glass-card p-4 group flex flex-col justify-between h-[280px] relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:opacity-[0.15] transition-opacity">
                                        <Package size={80} className="rotate-12" />
                                    </div>

                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 bg-white/5 px-2 py-1 rounded">{prod.category}</span>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${available > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                                {available > 0 ? `${available} In Stock` : 'Out of Stock'}
                                            </span>
                                        </div>
                                        <div className="w-full h-24 bg-gradient-to-br from-white/5 to-white/1 rounded-xl mb-4 flex items-center justify-center">
                                            {/* Placeholder for image */}
                                            <Package size={32} className="text-zinc-600" />
                                        </div>
                                        <h3 className="font-black text-lg text-white leading-tight mb-1">{prod.name}</h3>
                                        <p className="text-xs text-zinc-400 line-clamp-2 mb-2">{prod.description}</p>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto">
                                        <p className="text-cyan-400 font-black">Rs. {prod.price}</p>
                                        <button
                                            onClick={() => addToCart(prod)}
                                            disabled={available <= 0}
                                            className={`px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-all text-xs font-bold uppercase tracking-wider ${available > 0 ? 'bg-white/5 border border-white/10 hover:bg-cyan-400 hover:text-black hover:font-black' : 'bg-white/5 text-zinc-600 cursor-not-allowed'}`}
                                        >
                                            <Plus size={14} /> Add
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Shopping Cart Summary */}
                <div className="glass-card sticky top-8 overflow-hidden">
                    <div className="p-6 border-b border-white/5 bg-white/2 flex items-center justify-between">
                        <h3 className="font-black tracking-tight flex items-center gap-2">
                            <ShoppingCart size={18} className="text-cyan-400" />
                            Your Order
                        </h3>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-cyan-400 text-black rounded">
                            {cart.length} Items
                        </span>
                    </div>

                    <div className="p-6 max-h-[400px] overflow-y-auto custom-scrollbar space-y-4">
                        {cart.length === 0 ? (
                            <div className="py-20 flex flex-col items-center text-center opacity-20">
                                <ShoppingCart size={40} className="mb-4" />
                                <p className="text-xs font-black uppercase tracking-widest">Cart is empty</p>
                            </div>
                        ) : (
                            <AnimatePresence>
                                {cart.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex items-center justify-between gap-4 p-3 rounded-xl bg-white/3 border border-white/5 group"
                                    >
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-xs font-bold text-white truncate w-32">{item.name}</span>
                                            <span className="text-[10px] font-black text-cyan-400/80">Rs. {item.price * item.qty}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center bg-black/40 rounded-lg p-1 border border-white/5">
                                                <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:text-white text-zinc-500 transition-colors">
                                                    <Minus size={12} />
                                                </button>
                                                <span className="w-6 text-center text-xs font-black">{item.qty}</span>
                                                <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:text-white text-zinc-500 transition-colors">
                                                    <Plus size={12} />
                                                </button>
                                            </div>
                                            <button onClick={() => removeFromCart(item.id)} className="p-2 text-zinc-600 hover:text-red-400 transition-colors">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        )}
                    </div>

                    <div className="p-6 bg-[#0a0c10] border-t border-white/5 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Grand Total</span>
                            <span className="text-2xl font-black text-white">Rs. {total.toLocaleString()}</span>
                        </div>

                        <div className="space-y-3">
                            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Payment Method</span>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => setPaymentMethod("COD")}
                                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${paymentMethod === 'COD' ? 'bg-cyan-400/10 border-cyan-400 text-cyan-400' : 'bg-white/2 border-white/5 text-zinc-500 hover:border-white/10'}`}
                                >
                                    <Zap size={18} />
                                    <span className="text-[10px] font-bold uppercase">COD</span>
                                </button>
                                <button
                                    onClick={() => setPaymentMethod("Stripe")}
                                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${paymentMethod === 'Stripe' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'bg-white/2 border-white/5 text-zinc-500 hover:border-white/10'}`}
                                >
                                    <CreditCard size={18} />
                                    <span className="text-[10px] font-bold uppercase">Stripe</span>
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 rounded-xl bg-white/2 border border-white/5 flex flex-col gap-1">
                                <span className="text-[8px] font-black uppercase text-zinc-600">Points Earned</span>
                                <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                                    <Zap size={10} fill="currentColor" /> {Math.floor(total / 100)}
                                </span>
                            </div>
                            <div className="p-3 rounded-xl bg-white/2 border border-white/5 flex flex-col gap-1">
                                <span className="text-[8px] font-black uppercase text-zinc-600">Shipping</span>
                                <span className="text-xs font-bold text-emerald-400">FREE</span>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={cart.length === 0 || isProcessing}
                            className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 ${cart.length > 0
                                ? 'bg-gradient-to-r from-cyan-400 to-cyan-500 text-black font-black shadow-lg shadow-cyan-500/20'
                                : 'bg-white/5 text-zinc-600 cursor-not-allowed border border-white/10'
                                }`}
                        >
                            {isProcessing ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <CreditCard size={18} />
                            )}
                            {isProcessing ? "Processing..." : "Proceed to Checkout"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mock Stripe Modal */}
            <AnimatePresence>
                {showStripeMock && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#02040a]/80 backdrop-blur-xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="glass-card w-full max-w-md p-8 space-y-8 relative"
                        >
                            <button
                                onClick={() => setShowStripeMock(false)}
                                className="absolute top-6 right-6 text-zinc-500 hover:text-white"
                            >
                                <Loader2 className="animate-spin-slow" size={24} />
                            </button>

                            <div className="text-center space-y-2">
                                <div className="w-16 h-16 bg-indigo-500 rounded-2xl mx-auto flex items-center justify-center text-white mb-4">
                                    <CreditCard size={32} />
                                </div>
                                <h2 className="text-2xl font-black italic tracking-tight">Stripe Checkout</h2>
                                <p className="text-sm text-zinc-400 font-medium">Safe & Secure Payment Processing</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Card Information</label>
                                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between">
                                        <span className="text-sm font-medium text-zinc-400">4242 4242 4242 4242</span>
                                        <div className="flex gap-2 items-center">
                                            <span className="text-xs font-bold text-zinc-600">01 / 28</span>
                                            <span className="text-xs font-bold text-zinc-600">CVC</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase text-indigo-400">Total Charged</span>
                                        <span className="text-lg font-black text-white">Rs. {total.toLocaleString()}</span>
                                    </div>
                                    <CreditCard className="text-indigo-400/30" />
                                </div>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={isProcessing}
                                className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-black uppercase tracking-widest rounded-xl shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all"
                            >
                                {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} fill="currentColor" />}
                                {isProcessing ? "Authorizing..." : "Pay Now & Confirm Order"}
                            </button>

                            <div className="text-center">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Powered by Stripe Connect</span>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
