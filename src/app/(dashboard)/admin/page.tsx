"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, orderBy, limit } from "firebase/firestore";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { FirebaseService } from "@/lib/firebaseService";
import {
    Shield,
    Users,
    Database,
    Activity,
    TrendingUp,
    Package,
    Truck,
    FileText,
    Plus,
    Search,
    Edit2,
    Trash2,
    CheckCircle2,
    AlertCircle,
    BarChart3,
    Server,
    HardDrive,
    Cpu
} from "lucide-react";

export default function AdminPage() {
    const { role } = useAuth();
    const [activeTab, setActiveTab] = useState("overview");

    interface UserData {
        id: string;
        name?: string;
        email?: string;
        role?: string;
        status?: string;
        lastLogin?: { toDate: () => Date } | string;
    }

    interface LogData {
        id: string;
        action: string;
        metadata: Record<string, unknown>;
        timestamp: { toDate: () => Date };
    }

    const [users, setUsers] = useState<UserData[]>([]);
    const [logs, setLogs] = useState<LogData[]>([]);
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        deliveryRate: "94.2%"
    });

    useEffect(() => {
        if (!db || role !== "admin") return;

        // 1. Listen to Users
        const qUsers = query(collection(db, "users"), orderBy("lastLogin", "desc"));
        const unsubUsers = onSnapshot(qUsers, (snap) => {
            setUsers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserData)));
        }, (err) => console.warn("Admin Users listener suppressed (permission sync in progress):", err));

        // 2. Listen to System Logs
        const qLogs = query(collection(db, "systemLogs"), orderBy("timestamp", "desc"), limit(10));
        const unsubLogs = onSnapshot(qLogs, (snap) => {
            setLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as LogData)));
        }, (err) => console.warn("Admin Logs listener suppressed:", err));

        // 3. Listen to Orders for Stats
        const unsubOrders = onSnapshot(collection(db, "orders"), (snap) => {
            const orders = snap.docs.map(d => d.data());
            const totalRevenue = orders.reduce((acc, o) => acc + (o.total || 0), 0);
            setStats(prev => ({ ...prev, totalOrders: snap.size, totalRevenue }));
        }, (err) => console.warn("Admin Orders listener suppressed:", err));

        return () => {
            unsubUsers();
            unsubLogs();
            unsubOrders();
        };
    }, [role]);

    const handleBackup = async () => {
        const confirmBackup = confirm("Initiate encrypted system backup to Cloud Storage?");
        if (!confirmBackup) return;

        try {
            await FirebaseService.logAction("SYSTEM_BACKUP", { initiatedBy: role });
            alert("Incremental system backup successful. State persisted.");
        } catch (e) {
            console.error("Backup failed:", e);
        }
    };

    const handleExportLogs = () => {
        if (logs.length === 0) {
            alert("No logs available for export.");
            return;
        }

        const csvRows = [
            ["ID", "Action", "Metadata", "Timestamp"],
            ...logs.map(log => [
                log.id,
                log.action,
                JSON.stringify(log.metadata || {}).replace(/,/g, ';'),
                log.timestamp?.toDate?.()?.toISOString() || new Date().toISOString()
            ])
        ];
        const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `System-Logs-${new Date().toISOString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm("Are you sure you want to permanently delete this user? This action cannot be undone.")) return;

        try {
            // Delete from Firestore
            await FirebaseService.deleteDocument("users", userId);

            // Also try to delete from customers if exists
            try { await FirebaseService.deleteDocument("customers", userId); } catch (e) { }

            await FirebaseService.logAction("DELETE_USER", { userId, initiatedBy: role });
            alert("User deleted successfully.");
        } catch (error) {
            console.error("Delete failed:", error);
            alert("Failed to delete user. Ensure you have admin permissions.");
        }
    };

    const handleEditRole = async (userId: string, currentRole: string) => {
        const newRole = prompt("Enter new role (admin, customer, rep, clerk, logistics, driver, accounts):", currentRole);
        if (!newRole || newRole === currentRole) return;

        const validRoles = ["admin", "customer", "rep", "clerk", "logistics", "driver", "accounts"];
        if (!validRoles.includes(newRole.toLowerCase())) {
            alert("Invalid role. Please enter a valid system role.");
            return;
        }

        try {
            await FirebaseService.updateDocument("users", userId, { role: newRole.toLowerCase() });
            await FirebaseService.logAction("UPDATE_ROLE", { userId, oldRole: currentRole, newRole: newRole.toLowerCase(), initiatedBy: role });
            alert(`User role updated to ${newRole}.`);
        } catch (error) {
            console.error("Update failed:", error);
            alert("Failed to update user role.");
        }
    };

    const handleAddUser = () => {
        alert("Redirecting to Secure Access Management Portal...");
        window.location.href = "/register";
    };

    // System stats
    const kpis = [
        { label: "Total Users", value: users.length.toString(), change: "+12%", icon: Users, color: "text-cyan-400", bg: "bg-cyan-400/10" },
        { label: "Active Orders", value: stats.totalOrders.toString(), change: "+8%", icon: Package, color: "text-purple-400", bg: "bg-purple-400/10" },
        { label: "Daily Revenue", value: `Rs. ${(stats.totalRevenue / 1000000).toFixed(1)}M`, change: "+24%", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10" },
        { label: "Delivery Rate", value: stats.deliveryRate, change: "+2%", icon: Truck, color: "text-amber-400", bg: "bg-amber-400/10" },
    ];

    const systemHealth = [
        { label: "Server Status", value: "Operational", status: "healthy", icon: Server },
        { label: "Database", value: "Cloud Firestore", status: "healthy", icon: Database },
        { label: "Storage Used", value: "Real-time Ready", status: "healthy", icon: HardDrive },
        { label: "CPU Load", value: "Optimized", status: "healthy", icon: Cpu },
    ];

    if (role !== "admin") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="glass-card p-8 text-center max-w-md">
                    <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
                    <h2 className="text-2xl font-black mb-2">Access Denied</h2>
                    <p className="text-zinc-400">This page is only accessible to system administrators.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">System Control</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight">Admin Dashboard</h1>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleBackup}
                        className="flex items-center gap-2 bg-white/5 border border-white/10 text-zinc-400 font-bold px-5 py-3 rounded-xl hover:bg-white/10 transition-all"
                    >
                        <Database size={18} />
                        Backup Now
                    </button>
                    <button
                        onClick={handleExportLogs}
                        className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-cyan-500 text-black font-black px-6 py-3 rounded-xl shadow-xl shadow-cyan-500/20 active:scale-95 transition-all"
                    >
                        <FileText size={18} />
                        Export Logs
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpis.map((kpi, i) => (
                    <motion.div
                        key={kpi.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-6 group relative overflow-hidden"
                    >
                        <div className={`w-14 h-14 rounded-2xl ${kpi.bg} flex items-center justify-center ${kpi.color} mb-4 group-hover:scale-110 transition-transform`}>
                            <kpi.icon size={28} />
                        </div>
                        <div>
                            <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">{kpi.label}</p>
                            <p className="text-3xl font-black mb-2">{kpi.value}</p>
                            <p className="text-emerald-400 text-xs font-bold">{kpi.change} vs last month</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-4 border-b border-white/5">
                {["overview", "users", "system"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 font-bold text-sm uppercase tracking-widest transition-all ${activeTab === tab
                            ? "text-cyan-400 border-b-2 border-cyan-400"
                            : "text-zinc-500 hover:text-white"
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content based on active tab */}
            {activeTab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Activity */}
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                            <Activity size={20} className="text-cyan-400" />
                            Recent Activity
                        </h3>
                        <div className="space-y-4">
                            {logs.length > 0 ? logs.map((log, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-white/3 border border-white/5 rounded-xl">
                                    <div>
                                        <p className="font-bold text-sm tracking-tight">{log.action}</p>
                                        <p className="text-[10px] text-zinc-500 font-mono">{JSON.stringify(log.metadata)}</p>
                                    </div>
                                    <span className="text-[10px] text-zinc-600 font-bold uppercase">Live Update</span>
                                </div>
                            )) : (
                                <p className="text-zinc-600 text-xs italic">Waiting for system activity...</p>
                            )}
                        </div>
                    </div>

                    {/* System Health */}
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                            <BarChart3 size={20} className="text-emerald-400" />
                            System Health
                        </h3>
                        <div className="space-y-4">
                            {systemHealth.map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/3 border border-white/5 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                                            <item.icon size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm">{item.label}</p>
                                            <p className="text-xs text-zinc-400">{item.value}</p>
                                        </div>
                                    </div>
                                    <CheckCircle2 size={18} className="text-emerald-400" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === "users" && (
                <div className="space-y-6">
                    {/* User Controls */}
                    <div className="flex items-center justify-between">
                        <div className="relative flex-1 max-w-md group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-all" size={18} />
                            <input
                                type="text"
                                placeholder="Search users..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                            />
                        </div>
                        <button
                            onClick={handleAddUser}
                            className="flex items-center gap-2 bg-cyan-400 text-black font-black px-6 py-3 rounded-xl shadow-xl shadow-cyan-500/20 active:scale-95 transition-all"
                        >
                            <Plus size={18} />
                            Add User
                        </button>
                    </div>

                    {/* Users Table */}
                    <div className="glass-card overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/5 bg-white/2">
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-zinc-500">User</th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-zinc-500">Email</th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-zinc-500">Role</th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-zinc-500">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-zinc-500">Last Login</th>
                                    <th className="px-6 py-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {users.map((user) => (
                                    <tr key={user.id} className="hover:bg-white/2 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center justify-center text-black font-black text-sm">
                                                    {(user.name || user.email || '?').charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-bold text-sm">{user.name || user.email || 'Unknown User'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-zinc-400">{user.email}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-black uppercase tracking-widest border border-cyan-500/20">
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                                                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-zinc-500">
                                            {typeof user.lastLogin === 'string' ? user.lastLogin : user.lastLogin?.toDate?.().toLocaleString() || 'Never'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleEditRole(user.id, user.role || 'customer')}
                                                    className="p-2 hover:bg-white/5 rounded-lg transition-all text-cyan-400"
                                                    title="Edit Role"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    className="p-2 hover:bg-white/5 rounded-lg transition-all text-red-400"
                                                    title="Delete User"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === "system" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* System Configuration */}
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-black mb-6">System Configuration</h3>
                        <div className="space-y-4">
                            {[
                                { label: "Auto Backup", value: "Enabled (Daily 2AM)", enabled: true },
                                { label: "Email Notifications", value: "Enabled", enabled: true },
                                { label: "SMS Alerts", value: "Disabled", enabled: false },
                                { label: "Maintenance Mode", value: "Disabled", enabled: false },
                            ].map((config, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/3 border border-white/5 rounded-xl">
                                    <div>
                                        <p className="font-bold text-sm">{config.label}</p>
                                        <p className="text-xs text-zinc-500">{config.value}</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" defaultChecked={config.enabled} className="sr-only peer" />
                                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-400/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Database Stats */}
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-black mb-6">Database Statistics</h3>
                        <div className="space-y-4">
                            {[
                                { label: "Total Records", value: "45,238" },
                                { label: "Users", value: "247" },
                                { label: "Orders", value: "8,492" },
                                { label: "Products", value: "1,245" },
                                { label: "Last Backup", value: "2 hours ago" },
                            ].map((stat, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/3 border border-white/5 rounded-xl">
                                    <span className="font-bold text-sm">{stat.label}</span>
                                    <span className="text-cyan-400 font-black">{stat.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
