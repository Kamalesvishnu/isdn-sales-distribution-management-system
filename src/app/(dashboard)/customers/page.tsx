"use client";

import { motion } from "framer-motion";
import {
    Users,
    Search,
    Filter,
    Plus,
    Mail,
    Phone,
    MapPin,
    TrendingUp,
    ShoppingBag,
    MoreVertical,
    Star,
    XCircle,
    CheckCircle2,
    Loader2
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import { FirebaseService } from "@/lib/firebaseService";

interface CustomerData {
    id: string;
    name: string;
    email: string;
    phone: string;
    location: string;
    orders: number;
    revenue: string | number;
    rating: number;
    status: string;
}

export default function CustomersPage() {
    const { role, isDemo } = useAuth(); // Destructure isDemo
    const [customers, setCustomers] = useState<CustomerData[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        location: "",
    });

    useEffect(() => {
        if (!db || !["admin", "rep", "accounts"].includes(role || "")) {
            setLoading(false);
            return;
        }

        const q = query(collection(db, "customers"), orderBy("name", "asc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as CustomerData));
            setCustomers(data);
            setLoading(false);
        }, (err) => {
            console.warn("Customer listener failed (permission sync delay):", err);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [role]);

    const handleAddCustomer = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isDemo) {
            setIsSubmitting(true);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
            alert("Success (Demo Mode): Customer saved locally.");
            setCustomers(prev => [...prev, {
                id: `demo-${Date.now()}`,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                location: formData.location,
                orders: 0,
                revenue: "Rs. 0",
                rating: 5.0,
                status: "Active"
            }]);
            setShowAddModal(false);
            setFormData({ name: "", email: "", phone: "", location: "" });
            setIsSubmitting(false);
            return;
        }

        if (!db) return;

        setIsSubmitting(true);
        try {
            await addDoc(collection(db, "customers"), {
                ...formData,
                orders: 0,
                revenue: "Rs. 0",
                rating: 5.0,
                status: "Active",
                createdAt: serverTimestamp()
            });

            await FirebaseService.logAction("ADD_CUSTOMER", {
                name: formData.name,
                email: formData.email
            });

            setShowAddModal(false);
            setFormData({ name: "", email: "", phone: "", location: "" });
        } catch (error: any) {
            console.error("Failed to add customer:", error);
            alert(`Error saving customer: ${error.message || "Unknown permission error"}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "VIP": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
            case "Active": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            default: return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">CRM Suite</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight">Customer Management</h1>
                </div>
                {["admin", "rep", "accounts"].includes(role || "") && (
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-400 to-cyan-500 text-black font-black px-6 py-4 rounded-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all group"
                    >
                        <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                        Add Customer
                    </button>
                )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Total Customers", val: "1,247", icon: Users, color: "text-cyan-400" },
                    { label: "VIP Clients", val: "89", icon: Star, color: "text-amber-400" },
                    { label: "Total Revenue", val: "Rs. 45.2M", icon: TrendingUp, color: "text-emerald-400" },
                    { label: "Avg. Orders/Month", val: "342", icon: ShoppingBag, color: "text-purple-400" },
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
                <div className="relative flex-1 max-w-md group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-all" size={18} />
                    <input
                        type="text"
                        placeholder="Search customers..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                    />
                </div>
                <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-zinc-400">
                        <Filter size={16} /> Status
                    </button>
                    <button className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-zinc-400">
                        <MapPin size={16} /> Location
                    </button>
                </div>
            </div>

            {/* Customers Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {customers.map((customer, i) => (
                    <motion.div
                        key={customer.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card group"
                    >
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-purple-500/20 border border-white/10 flex items-center justify-center text-cyan-400 font-black text-xl">
                                        {customer.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-black text-lg tracking-tight">{customer.name}</h3>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">{customer.id}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusColor(customer.status)}`}>
                                        {customer.status}
                                    </div>
                                    <button className="p-2 hover:bg-white/5 rounded-lg transition-all text-zinc-500 hover:text-white">
                                        <MoreVertical size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-3 text-sm">
                                    <Mail size={14} className="text-zinc-600" />
                                    <span className="text-zinc-400 font-medium">{customer.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <Phone size={14} className="text-zinc-600" />
                                    <span className="text-zinc-400 font-medium">{customer.phone}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <MapPin size={14} className="text-zinc-600" />
                                    <span className="text-zinc-400 font-medium">{customer.location}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/5">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Orders</span>
                                    <span className="text-lg font-black text-white">{customer.orders}</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Revenue</span>
                                    <span className="text-lg font-black text-cyan-400">{customer.revenue}</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Rating</span>
                                    <div className="flex items-center gap-1">
                                        <Star size={14} className="text-amber-400 fill-amber-400" />
                                        <span className="text-lg font-black text-white">{customer.rating}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Add Customer Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#02040a]/80 backdrop-blur-xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="glass-card w-full max-w-lg p-8 border border-white/10 shadow-2xl space-y-8"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col gap-1">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-400/80">CRM Entry</h3>
                                <h2 className="text-2xl font-black italic tracking-tight">Add New Customer</h2>
                            </div>
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="p-2 hover:bg-white/5 rounded-full transition-colors text-zinc-500 hover:text-white"
                            >
                                <XCircle size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleAddCustomer} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Full Name</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Island Mart"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Email Address</label>
                                    <input
                                        required
                                        type="email"
                                        placeholder="contact@islandmart.com"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Phone Number</label>
                                    <input
                                        required
                                        type="tel"
                                        placeholder="+94 77 123 4567"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Location / Zone</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Colombo 07"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-gradient-to-r from-emerald-400 to-cyan-500 text-black font-black py-4 rounded-xl shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>Save Customer Record <CheckCircle2 size={18} /></>
                                )}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
