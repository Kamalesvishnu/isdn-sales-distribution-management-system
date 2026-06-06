"use client";

import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { Order } from "@/lib/simulation";
import {
    TrendingUp,
    BarChart3,
    PieChart,
    Activity,
    DollarSign,
    Package,
    Users,
    Truck,
    Calendar,
    Download
} from "lucide-react";

export default function AnalyticsPage() {
    const { role } = useAuth();
    const [metrics, setMetrics] = useState({
        revenue: 0,
        orders: 0,
        customers: 0,
        successRate: "94.8%"
    });

    useEffect(() => {
        if (!db || !["admin", "accounts", "rep"].includes(role || "")) return;

        // Listen to Orders for Revenue & Count
        const unsubOrders = onSnapshot(collection(db, "orders"), (snap) => {
            const orders = snap.docs.map(d => d.data() as Order);
            const revenue = orders.reduce((acc, o) => acc + (o.total || 0), 0);
            setMetrics(prev => ({ ...prev, orders: snap.size, revenue }));
        }, (err) => console.warn("Analytics Orders listener failed:", err));

        // Listen to Customers
        const unsubCustomers = onSnapshot(collection(db, "customers"), (snap) => {
            setMetrics(prev => ({ ...prev, customers: snap.size }));
        }, (err) => console.warn("Analytics Customers listener failed:", err));

        return () => {
            unsubOrders();
            unsubCustomers();
        };
    }, [role]);

    // Sample analytics data
    const revenueData = [
        { month: "Jan", revenue: 3200000, orders: 245 },
        { month: "Feb", revenue: 3800000, orders: 289 },
        { month: "Mar", revenue: 4100000, orders: 312 },
        { month: "Apr", revenue: 3600000, orders: 276 },
        { month: "May", revenue: 4500000, orders: 345 },
        { month: "Jun", revenue: 4200000, orders: 318 },
    ];

    const topProducts = [
        { name: "Premium Beverage 500ml", sales: 15420, revenue: "Rs. 2.3M", growth: "+18%" },
        { name: "Eco Friendly Detergent", sales: 8920, revenue: "Rs. 2.5M", growth: "+25%" },
        { name: "Whole Wheat Biscuits", sales: 12500, revenue: "Rs. 1.5M", growth: "+12%" },
        { name: "Organic Fruit Juice", sales: 6200, revenue: "Rs. 1.2M", growth: "+8%" },
    ];

    const rdcPerformance = [
        { name: "North RDC", orders: 1250, deliveryRate: "96%", revenue: "Rs. 8.2M" },
        { name: "South RDC", orders: 980, deliveryRate: "94%", revenue: "Rs. 6.8M" },
        { name: "East RDC", orders: 1120, deliveryRate: "95%", revenue: "Rs. 7.5M" },
        { name: "West RDC", orders: 890, deliveryRate: "92%", revenue: "Rs. 5.9M" },
        { name: "Central RDC", orders: 1340, deliveryRate: "97%", revenue: "Rs. 9.1M" },
    ];

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">Business Intelligence</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight">Analytics & Reports</h1>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 bg-white/5 border border-white/10 text-zinc-400 font-bold px-5 py-3 rounded-xl hover:bg-white/10 transition-all">
                        <Calendar size={18} />
                        Last 30 Days
                    </button>
                    <button className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-cyan-500 text-black font-black px-6 py-3 rounded-xl shadow-xl shadow-cyan-500/20 active:scale-95 transition-all">
                        <Download size={18} />
                        Export Report
                    </button>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total Revenue", value: `Rs. ${(metrics.revenue / 1000000).toFixed(1)}M`, change: "+24.3%", icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { label: "Orders Processed", value: metrics.orders.toLocaleString(), change: "+18.7%", icon: Package, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { label: "Active Customers", value: metrics.customers.toLocaleString(), change: "+12.5%", icon: Users, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { label: "Delivery Success", value: metrics.successRate, change: "+2.1%", icon: Truck, color: "text-amber-400", bg: "bg-amber-400/10" },
                ].map((metric, i) => (
                    <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-6"
                    >
                        <div className={`w-12 h-12 rounded-xl ${metric.bg} flex items-center justify-center ${metric.color} mb-4`}>
                            <metric.icon size={24} />
                        </div>
                        <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">{metric.label}</p>
                        <p className="text-3xl font-black mb-2">{metric.value}</p>
                        <p className="text-emerald-400 text-xs font-bold">{metric.change} vs last period</p>
                    </motion.div>
                ))}
            </div>

            {/* Revenue Trend */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black flex items-center gap-2">
                        <TrendingUp size={20} className="text-cyan-400" />
                        Revenue Trend
                    </h3>
                    <div className="flex items-center gap-4 text-xs font-bold">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-cyan-400" />
                            <span>Revenue</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-purple-400" />
                            <span>Orders</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-end justify-between gap-4 h-64">
                    {revenueData.map((data, i) => {
                        const maxRevenue = Math.max(...revenueData.map(d => d.revenue));
                        const height = (data.revenue / maxRevenue) * 100;
                        return (
                            <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${height}%` }}
                                    transition={{ delay: i * 0.1, duration: 0.5 }}
                                    className="w-full bg-gradient-to-t from-cyan-500 to-cyan-400 rounded-t-xl relative group min-h-[20px]"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
                                        Rs. {(data.revenue / 1000000).toFixed(1)}M
                                    </div>
                                </motion.div>
                                <span className="text-xs font-bold text-zinc-500">{data.month}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Products */}
                <div className="glass-card p-6">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                        <BarChart3 size={20} className="text-purple-400" />
                        Top Performing Products
                    </h3>
                    <div className="space-y-4">
                        {topProducts.map((product, i) => (
                            <div key={i} className="p-4 bg-white/3 border border-white/5 rounded-xl">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-bold text-sm">{product.name}</span>
                                    <span className="text-emerald-400 text-xs font-bold">{product.growth}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs text-zinc-500">
                                    <span>{product.sales.toLocaleString()} units sold</span>
                                    <span className="text-cyan-400 font -bold">{product.revenue}</span>
                                </div>
                                <div className="mt-2 w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full"
                                        style={{ width: `${(i + 1) * 20}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RDC Performance */}
                <div className="glass-card p-6">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                        <PieChart size={20} className="text-amber-400" />
                        RDC Performance
                    </h3>
                    <div className="space-y-4">
                        {rdcPerformance.map((rdc, i) => (
                            <div key={i} className="p-4 bg-white/3 border border-white/5 rounded-xl">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="font-bold">{rdc.name}</span>
                                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-black">
                                        {rdc.deliveryRate}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-xs">
                                    <div>
                                        <p className="text-zinc-600 font-bold uppercase tracking-wider mb-1">Orders</p>
                                        <p className="font-black text-lg">{rdc.orders}</p>
                                    </div>
                                    <div>
                                        <p className="text-zinc-600 font-bold uppercase tracking-wider mb-1">Revenue</p>
                                        <p className="font-black text-lg text-cyan-400">{rdc.revenue}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Export Options */}
            <div className="glass-card p-6">
                <h3 className="text-xl font-black mb-6">Export Reports</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { label: "Sales Report", format: "PDF" },
                        { label: "Inventory Summary", format: "Excel" },
                        { label: "Delivery Analytics", format: "CSV" },
                    ].map((report, i) => (
                        <button
                            key={i}
                            className="p-4 bg-white/3 border border-white/5 rounded-xl hover:border-cyan-400/30 hover:bg-white/5 transition-all flex items-center justify-between group"
                        >
                            <div className="flex flex-col gap-1">
                                <span className="font-bold text-sm">{report.label}</span>
                                <span className="text-zinc-600 text-xs">{report.format} Format</span>
                            </div>
                            <Download size={18} className="text-zinc-600 group-hover:text-cyan-400 transition-colors" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
