"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
    Package,
    Search,
    Filter,
    Plus,
    ArrowUpDown,
    MoreVertical,
    AlertCircle,
    Zap,
    Warehouse,
    ArrowRightLeft,
    CheckCircle2,
    XCircle,
    RotateCcw,
    Loader2
} from "lucide-react";
import { simulation } from "@/lib/simulation";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, doc, setDoc, serverTimestamp, increment, where, getDocs, runTransaction } from "firebase/firestore";
import { ProductService } from "@/lib/products";
import { Product, Order, OrderItem, Delivery, Invoice, Notification } from "@/lib/simulation";
import { FirebaseService } from "@/lib/firebaseService";

export default function InventoryPage() {
    const { role } = useAuth();
    const [selectedRDC, setSelectedRDC] = useState("North RDC");
    const [showAdjustModal, setShowAdjustModal] = useState<string | null>(null);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [isTransferring, setIsTransferring] = useState(false);
    const [transferData, setTransferData] = useState({
        targetRDC: "",
        productId: "",
        quantity: 0
    });
    const [inventory, setInventory] = useState<Record<string, number>>({});
    const [dbProducts, setDbProducts] = useState<Product[]>([]);

    const RDCs = ["North RDC", "South RDC", "East RDC", "West RDC", "Central RDC"];

    // Load Products & Live Inventory
    useEffect(() => {
        if (!db) return;

        // 1. Fetch Products once (or listen if preferred)
        ProductService.getAll().then(setDbProducts);

        // 2. Listen to Inventory for selected RDC
        const q = query(collection(db, "inventory"), where("rdc", "==", selectedRDC));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const stockMap: Record<string, number> = {};
            snapshot.docs.forEach(doc => {
                const data = doc.data();
                stockMap[data.productId] = data.stock;
            });
            setInventory(stockMap);
        }, (err) => {
            console.warn("Inventory listener failed (permissions or index):", err);
            // Optional: fallback to simulation if needed
        });

        return () => unsubscribe();
    }, [selectedRDC]);

    // Merge Catalog with Live Stock
    const products = dbProducts.map(p => {
        const stock = inventory[p.id] || 0;
        let status = "In Stock";
        if (stock === 0) status = "Out of Stock";
        else if (stock < 50) status = "Critically Low";
        else if (stock < 100) status = "Low Stock";

        return { ...p, stock, status };
    });

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">{selectedRDC} Console</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight">Stock Management</h1>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-3 rounded-xl">
                        <Warehouse size={18} className="text-zinc-500" />
                        <select
                            className="bg-transparent text-sm font-bold text-white outline-none cursor-pointer"
                            value={selectedRDC}
                            onChange={(e) => setSelectedRDC(e.target.value)}
                        >
                            {RDCs.map(rdc => <option key={rdc} value={rdc} className="bg-[#02040a]">{rdc}</option>)}
                        </select>
                    </div>
                    {(role === "clerk" || role === "admin") && (
                        <button
                            onClick={() => setShowTransferModal(true)}
                            className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-cyan-500 text-black font-black px-6 py-3 rounded-xl shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
                        >
                            <ArrowRightLeft size={20} />
                            Transfer Stock
                        </button>
                    )}
                </div>
            </div>

            {/* Promotions Banner */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative overflow-hidden rounded-3xl p-8 bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-white/5 group"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-400/10 blur-[80px] rounded-full group-hover:bg-cyan-400/20 transition-all duration-700" />
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="space-y-4 max-w-xl text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-400 text-black rounded-full text-[10px] font-black uppercase tracking-widest">
                            <Zap size={10} fill="currentColor" />
                            Flash Promotion
                        </div>
                        <h2 className="text-3xl font-black tracking-tighter italic">SEASONAL STOCK CLEARANCE</h2>
                        <p className="text-zinc-400 font-medium leading-relaxed">
                            Order any <span className="text-cyan-400 font-bold">Beverage</span> bulk pack today and get an extra <span className="text-white font-bold">15% discount</span> on your next delivery. Limited time offer!
                        </p>
                        <button className="bg-white text-black font-black px-8 py-3 rounded-xl hover:scale-[1.05] transition-all text-sm shadow-xl shadow-white/5">
                            Apply Offer
                        </button>
                    </div>
                    <div className="flex-shrink-0 animate-bounce decoration-delay-1000">
                        <div className="w-32 h-32 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 text-5xl font-black shadow-2xl">
                            -15%
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Controls */}
            <div className="flex flex-wrap gap-4 items-center justify-between bg-white/3 border border-white/5 p-4 rounded-2xl backdrop-blur-md">
                <div className="flex items-center gap-4 flex-1 min-w-[300px]">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Filter by product name or ID..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 outline-none focus:border-cyan-400/30 transition-all text-sm"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-sm font-semibold text-zinc-400">
                        <Filter size={18} />
                        Category
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-600 uppercase tracking-widest mr-2">Sort By:</span>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-sm font-semibold text-zinc-400">
                        Lately Added <ArrowUpDown size={16} />
                    </button>
                </div>
            </div>

            {/* Table Section */}
            <div className="glass-card overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/5 bg-white/2">
                            <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-zinc-500">Product Info</th>
                            <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-zinc-500">Category</th>
                            <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-zinc-500">Stock Level</th>
                            <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-zinc-500">Price</th>
                            <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-zinc-500">Status</th>
                            <th className="px-6 py-5"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {products.map((product) => (
                            <tr key={product.id} className="hover:bg-cyan-400/[0.02] transition-colors group">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                                            <Package size={20} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm tracking-tight">{product.name}</span>
                                            <span className="text-[10px] text-zinc-600 font-bold uppercase">{product.id}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <span className="text-xs font-bold text-zinc-400 bg-white/5 px-3 py-1 rounded-full border border-white/5">{product.category}</span>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex flex-col gap-1.5">
                                        <span className="text-sm font-black">{product.stock.toLocaleString()} units</span>
                                        <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${product.stock < 100 ? 'bg-red-500' : 'bg-cyan-400'} rounded-full`}
                                                style={{ width: `${Math.min((product.stock / 1500) * 100, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <span className="text-sm font-bold text-zinc-300">{product.price}</span>
                                </td>
                                <td className="px-6 py-5">
                                    {product.status === "In Stock" ? (
                                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">In Stock</span>
                                    ) : product.status === "Low Stock" ? (
                                        <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-[10px] font-black uppercase tracking-widest border border-amber-500/20">Low Stock</span>
                                    ) : (
                                        <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-[10px] font-black uppercase tracking-widest border border-red-500/20 flex items-center gap-1 w-fit">
                                            <AlertCircle size={10} /> Critical
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-5 text-right">
                                    {(role === "clerk" || role === "admin") ? (
                                        <button
                                            onClick={() => setShowAdjustModal(product.id)}
                                            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold hover:bg-cyan-400 hover:text-black transition-all"
                                        >
                                            Adjust
                                        </button>
                                    ) : (
                                        <button className="text-zinc-600 hover:text-white transition-colors">
                                            <MoreVertical size={20} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Adjustment Modal */}
            {showAdjustModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#02040a]/80 backdrop-blur-xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card w-full max-w-md p-8 border border-white/10 shadow-2xl space-y-8"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black italic tracking-tight">Adjust Inventory</h3>
                            <button onClick={() => setShowAdjustModal(null)} className="text-zinc-500 hover:text-white transition-colors cursor-pointer">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {[
                                { label: "Received Goods", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10" },
                                { label: "Returned Goods", icon: RotateCcw, color: "text-amber-400", bg: "bg-amber-500/10" },
                                { label: "Damaged Stock", icon: AlertCircle, color: "text-red-400", bg: "bg-red-500/10" },
                            ].map((type) => (
                                <button
                                    key={type.label}
                                    onClick={async () => {
                                        if (db && showAdjustModal) {
                                            const inventoryRef = doc(db, "inventory", `${selectedRDC}_${showAdjustModal}`);
                                            await setDoc(inventoryRef, {
                                                rdc: selectedRDC,
                                                productId: showAdjustModal,
                                                stock: increment(50), // Demo adjustment
                                                updatedAt: serverTimestamp()
                                            }, { merge: true });
                                            setShowAdjustModal(null);
                                        }
                                    }}
                                    className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-cyan-400/30 hover:bg-white/10 transition-all group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl ${type.bg} flex items-center justify-center ${type.color}`}>
                                            <type.icon size={20} />
                                        </div>
                                        <span className="font-bold text-sm">{type.label}</span>
                                    </div>
                                    <ArrowRightLeft size={16} className="text-zinc-600 group-hover:text-cyan-400 transition-colors" />
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Transfer Modal */}
            {showTransferModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#02040a]/80 backdrop-blur-xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card w-full max-w-md p-8 space-y-8"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black italic tracking-tight uppercase">Inventory Transfer</h3>
                            <button onClick={() => setShowTransferModal(false)} className="text-zinc-500 hover:text-white cursor-pointer">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Destination RDC</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 outline-none text-sm font-bold"
                                    value={transferData.targetRDC}
                                    onChange={(e) => setTransferData({ ...transferData, targetRDC: e.target.value })}
                                >
                                    <option value="" className="bg-[#02040a]">Select Destination</option>
                                    {RDCs.filter(r => r !== selectedRDC).map(rdc => (
                                        <option key={rdc} value={rdc} className="bg-[#02040a]">{rdc}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Select Product</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 outline-none text-sm font-bold"
                                    value={transferData.productId}
                                    onChange={(e) => setTransferData({ ...transferData, productId: e.target.value })}
                                >
                                    <option value="" className="bg-[#02040a]">Select Product</option>
                                    {dbProducts.map(p => (
                                        <option key={p.id} value={p.id} className="bg-[#02040a]">{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Quantity</label>
                                <input
                                    type="number"
                                    placeholder="Enter Amount"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 outline-none text-sm font-bold"
                                    value={transferData.quantity || ""}
                                    onChange={(e) => setTransferData({ ...transferData, quantity: parseInt(e.target.value) || 0 })}
                                />
                            </div>
                        </div>

                        <button
                            disabled={isTransferring || !transferData.targetRDC || !transferData.productId || transferData.quantity <= 0}
                            onClick={async () => {
                                if (!db) return;
                                setIsTransferring(true);
                                try {
                                    await runTransaction(db, async (transaction) => {
                                        const sourceRef = doc(db!, "inventory", `${selectedRDC}_${transferData.productId}`);
                                        const targetRef = doc(db!, "inventory", `${transferData.targetRDC}_${transferData.productId}`);

                                        const sourceSnap = await transaction.get(sourceRef);
                                        const currentStock = sourceSnap.exists() ? sourceSnap.data().stock : 0;

                                        if (currentStock < transferData.quantity) {
                                            throw new Error("Insufficient stock at source RDC");
                                        }

                                        // Update Source
                                        transaction.update(sourceRef, {
                                            stock: increment(-transferData.quantity),
                                            updatedAt: serverTimestamp()
                                        });

                                        // Update Target
                                        transaction.set(targetRef, {
                                            rdc: transferData.targetRDC,
                                            productId: transferData.productId,
                                            stock: increment(transferData.quantity),
                                            updatedAt: serverTimestamp()
                                        }, { merge: true });
                                    });

                                    await FirebaseService.logAction("STOCK_TRANSFER", {
                                        from: selectedRDC,
                                        to: transferData.targetRDC,
                                        productId: transferData.productId,
                                        quantity: transferData.quantity
                                    });

                                    alert("Transfer highly prioritized and synchronized.");
                                    setShowTransferModal(false);
                                } catch (e: unknown) {
                                    const errorMessage = e instanceof Error ? e.message : String(e);
                                    console.error("Transfer failed:", e);
                                    alert(errorMessage || "Transfer error.");
                                } finally {
                                    setIsTransferring(false);
                                }
                            }}
                            className="w-full py-4 bg-cyan-400 text-black font-black uppercase tracking-widest rounded-xl shadow-xl shadow-cyan-500/20 disabled:opacity-50"
                        >
                            {isTransferring ? (
                                <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                            ) : (
                                "Authorize Transfer"
                            )}
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
