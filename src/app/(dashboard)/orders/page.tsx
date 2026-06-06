"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import {
    ShoppingCart,
    Search,
    Filter,
    Plus,
    Calendar,
    ChevronRight,
    Clock,
    CheckCircle2,
    Truck,
    Package,
    ArrowUpRight,
    CreditCard,
    Zap
} from "lucide-react";
import { simulation, Order } from "@/lib/simulation";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, orderBy, where } from "firebase/firestore";
import { FirebaseService } from "@/lib/firebaseService";

export default function OrdersPage() {
    const { role, user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);

    useEffect(() => {
        if (!db || !role || !user) return;

        let q;
        if (role === "admin" || role === "logistics" || role === "clerk" || role === "accounts") {
            q = query(collection(db, "orders"), orderBy("timestamp", "desc"));
        } else if (role === "customer") {
            q = query(collection(db, "orders"), where("customerId", "==", user.uid), orderBy("timestamp", "desc"));
        } else if (role === "rep") {
            q = query(collection(db, "orders"), where("createdBy", "==", user.uid), orderBy("timestamp", "desc"));
        } else {
            return;
        }

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
            setOrders(data);
        }, (err) => {
            console.error("🔥 Order listener blocked. Check Firestore Rules/Indexes:", err);
            // No simulation fallback - we want real data or nothing
            setOrders([]);
        });

        return () => unsubscribe();
    }, [role, user]);

    useEffect(() => {
        FirebaseService.logAction("VIEW_ORDERS", { count: orders.length });
    }, [orders.length]);

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "Pending": return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
            case "Processing": return "bg-purple-500/10 text-purple-400 border-purple-500/20";
            case "Out for Delivery":
            case "OutForDelivery": return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
            case "Delivered": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            default: return "bg-white/10 text-white border-white/20";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "Pending": return <Clock size={12} />;
            case "Processing": return <Package size={12} />;
            case "Out for Delivery":
            case "OutForDelivery": return <Truck size={12} />;
            case "Delivered": return <CheckCircle2 size={12} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">Order Lifecycle</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight">Sales & Distribution</h1>
                </div>
                {(role === "customer" || role === "rep" || role === "admin") && (
                    <Link href="/orders/new">
                        <button className="flex items-center gap-2 bg-white text-black font-black px-6 py-4 rounded-xl shadow-xl active:scale-95 transition-all group">
                            <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                            New Order Request
                        </button>
                    </Link>
                )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Active Orders", val: orders.length.toString(), icon: Clock, color: "text-purple-400" },
                    { label: "On the Road", val: "5", icon: Truck, color: "text-cyan-400" },
                    { label: "Revenue (Today)", val: "Rs. 1.2M", icon: ShoppingCart, color: "text-emerald-400" },
                    { label: "RDC Stock Pulls", val: "28", icon: Package, color: "text-amber-400" },
                ].map((stat) => (
                    <div key={stat.label} className="glass-card p-4 flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}>
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{stat.label}</p>
                            <p className="text-xl font-black">{stat.val}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 items-center justify-between bg-white/3 border border-white/5 p-4 rounded-2xl">
                <div className="flex items-center gap-4 flex-1 min-w-[300px]">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-all font-bold" size={18} />
                        <input
                            type="text"
                            placeholder="Search by ID, Customer..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-zinc-400">
                        <Filter size={16} /> Filter
                    </button>
                </div>
                <button className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-sm font-bold text-zinc-300">
                    <Calendar size={18} /> Oct 2026
                </button>
            </div>

            {/* Orders List */}
            <div className="space-y-4">
                {orders.map((order, i) => (
                    <motion.div
                        key={order.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 group cursor-pointer hover:border-cyan-400/30 transition-all"
                    >
                        <div className="flex items-center gap-6">
                            <div className="w-14 h-14 rounded-2xl bg-white/3 border border-white/5 flex items-center justify-center text-zinc-500 group-hover:bg-cyan-400 group-hover:text-black transition-all">
                                <ShoppingCart size={24} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-black text-lg tracking-tight">{order.id}</span>
                                    {order.type && (
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded bg-white/5 text-zinc-500">
                                            {order.type}
                                        </span>
                                    )}
                                </div>
                                <span className="text-zinc-400 font-bold text-sm">{order.customer}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-16">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Items</span>
                                <span className="font-bold text-sm">{order.items} SKU Units</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Total Amount</span>
                                <span className="font-black text-sm text-cyan-400">Rs. {typeof order.total === 'number' ? order.total.toLocaleString() : order.total}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Status</span>
                                <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest w-fit ${getStatusStyles(order.status)}`}>
                                    {getStatusIcon(order.status)}
                                    {order.status}
                                </div>
                            </div>
                            {order.paymentMethod && (
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Payment</span>
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-400">
                                        {order.paymentMethod === 'Stripe' ? <CreditCard size={12} className="text-indigo-400" /> : <Zap size={12} className="text-amber-400" />}
                                        {order.paymentMethod}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-6">
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Created On</span>
                                <span className="text-xs font-bold">{order.date}</span>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-zinc-500 group-hover:text-white group-hover:bg-white/10 transition-all">
                                <ChevronRight size={20} />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="flex justify-center pt-6">
                <button className="text-zinc-500 text-xs font-black uppercase tracking-widest hover:text-cyan-400 transition-colors flex items-center gap-2">
                    Load More Orders <ArrowUpRight size={14} />
                </button>
            </div>
        </div>
    );
}
