"use client";

import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import {
    ShoppingBag,
    TrendingUp,
    Clock,
    CheckCircle2,
    Package,
    MapPin,
    ArrowUpRight,
    Users,
    Truck,
    FileText,
    Zap,
    Shield
} from "lucide-react";

export default function DashboardPage() {
    const { role, user } = useAuth();

    const getStats = () => {
        switch (role) {
            case "admin":
                return [
                    { label: "Total Revenue", value: "Rs. 4.2M", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Active Users", value: "128", icon: Users, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { label: "Pending Orders", value: "45", icon: Clock, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { label: "System Health", value: "99.9%", icon: Shield, color: "text-amber-400", bg: "bg-amber-400/10" },
                ];
            case "rep":
                return [
                    { label: "My Sales", value: "Rs. 850K", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Assigned Customers", value: "12", icon: Users, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { label: "Active Quotes", value: "8", icon: FileText, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { label: "Order Goal", value: "85%", icon: Zap, color: "text-amber-400", bg: "bg-amber-400/10" },
                ];
            case "clerk":
                return [
                    { label: "Total SKU Units", value: "14,200", icon: Package, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Low Stock Items", value: "5", icon: Shield, color: "text-red-400", bg: "bg-red-400/10" },
                    { label: "Pending Transfers", value: "3", icon: Truck, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { label: "Space Utilization", value: "78%", icon: TrendingUp, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                ];
            case "logistics":
                return [
                    { label: "Departing Today", value: "18", icon: Truck, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { label: "Active Routes", value: "5", icon: MapPin, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { label: "Idle Drivers", value: "2", icon: Users, color: "text-amber-400", bg: "bg-amber-400/10" },
                    { label: "On-Time Rate", value: "94%", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                ];
            case "driver":
                return [
                    { label: "Today's Tasks", value: "5/8", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Next Stop", value: "Petta", icon: MapPin, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { label: "Total Distance", value: "45km", icon: Truck, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { label: "Shift End", value: "18:00", icon: Clock, color: "text-amber-400", bg: "bg-amber-400/10" },
                ];
            case "accounts":
                return [
                    { label: "Pending Payments", value: "Rs. 1.2M", icon: FileText, color: "text-red-400", bg: "bg-red-400/10" },
                    { label: "Verified Today", value: "Rs. 640K", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Overdue Invoices", value: "12", icon: Clock, color: "text-amber-400", bg: "bg-amber-400/10" },
                    { label: "Tax Liability", value: "Rs. 45K", icon: Shield, color: "text-purple-400", bg: "bg-purple-400/10" },
                ];
            case "customer":
            default:
                return [
                    { label: "Total Orders", value: "24", icon: ShoppingBag, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { label: "Active Orders", value: "3", icon: Clock, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { label: "Completed", value: "21", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Current Balance", value: "Rs. 12,450", icon: TrendingUp, color: "text-amber-400", bg: "bg-amber-400/10" },
                ];
        }
    };

    const stats = getStats();

    return (
        <div className="space-y-10">
            {/* Welcome Section */}
            <div className="flex flex-col gap-2">
                <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">
                    {role ? `${role.charAt(0).toUpperCase() + role.slice(1)} Workspace` : "User Portal"}
                </h2>
                <h1 className="text-4xl font-extrabold tracking-tight">System Overview</h1>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-6 flex flex-col gap-4 group"
                    >
                        <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}>
                            <stat.icon size={24} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">{stat.label}</span>
                            <span className="text-2xl font-black mt-1">{stat.value}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Orders */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold tracking-tight">Recent Deliveries</h3>
                        <button className="text-cyan-400 text-sm font-semibold flex items-center gap-1 hover:underline">
                            View all <ArrowUpRight size={16} />
                        </button>
                    </div>

                    <div className="space-y-4">
                        {[1, 2, 3].map((order) => (
                            <div key={order} className="glass-card p-5 flex items-center justify-between group cursor-pointer">
                                <div className="flex items-center gap-5">
                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-zinc-400">
                                        <Package size={22} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm">Order #ISDN-{(10234 + order)}</h4>
                                        <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1">
                                            <MapPin size={12} /> Delivered to North RDC Sector B
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">
                                        Delivered
                                    </span>
                                    <span className="text-[10px] text-zinc-600 font-medium">May 24, 2026</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Promotions/Ads */}
                <div className="space-y-6">
                    <h3 className="text-xl font-bold tracking-tight">Featured Offers</h3>
                    <div className="glass-card h-[400px] overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 group-hover:scale-110 transition-transform duration-700" />
                        <div className="absolute inset-0 p-8 flex flex-col justify-end bg-gradient-to-t from-[#02040a] to-transparent">
                            <span className="w-fit px-3 py-1 rounded-full bg-cyan-400 text-black text-[10px] font-black uppercase tracking-widest mb-4">Summer Sale</span>
                            <h4 className="text-2xl font-black mb-2">30% OFF on Beverages</h4>
                            <p className="text-zinc-400 text-sm mb-6">Order bulk stock from the Central RDC to get instant seasonal discounts.</p>
                            <button className="w-full bg-white text-black font-bold py-3 rounded-xl active:scale-95 transition-all">Shop Now</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
