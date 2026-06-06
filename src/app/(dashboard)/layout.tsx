"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Truck,
    Users,
    FileText,
    Settings,
    LogOut,
    Search,
    BarChart3,
    ShieldCheck
} from "lucide-react";
import { motion } from "framer-motion";
import NotificationCenter from "@/components/NotificationCenter";

const NAV_ITEMS = [
    { icon: LayoutDashboard, label: "Overview", href: "/dashboard", roles: ["admin", "customer", "rep", "clerk", "logistics", "driver", "accounts"] },
    { icon: ShoppingCart, label: "Orders", href: "/orders", roles: ["admin", "customer", "rep", "clerk", "logistics"] },
    { icon: Package, label: "Inventory", href: "/inventory", roles: ["admin", "clerk", "rep", "customer"] },
    { icon: Truck, label: "Deliveries", href: "/deliveries", roles: ["admin", "logistics", "driver", "customer"] },
    { icon: FileText, label: "Invoices", href: "/invoices", roles: ["admin", "accounts", "customer"] },
    { icon: Users, label: "Customers", href: "/customers", roles: ["admin", "rep", "accounts"] },
    { icon: BarChart3, label: "Analytics", href: "/analytics", roles: ["admin", "accounts", "rep"] },
    { icon: ShieldCheck, label: "Admin", href: "/admin", roles: ["admin"] },
    { icon: Settings, label: "Settings", href: "/settings", roles: ["admin", "customer", "rep", "clerk", "logistics", "driver", "accounts"] },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, loading, role, logout } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await logout();
        router.push("/login");
    };

    const filteredNavItems = NAV_ITEMS.filter(item =>
        !role || item.roles.includes(role.toLowerCase())
    );

    // Strict Page-Level Guard
    useEffect(() => {
        if (!loading && user && role) {
            const currentPath = window.location.pathname;
            const matchingItem = NAV_ITEMS.find(item => item.href === currentPath);
            if (matchingItem && !matchingItem.roles.includes(role.toLowerCase())) {
                router.replace("/unauthorized");
            }
        }
    }, [user, role, loading, router]);

    // Auth Guard
    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#02040a]">
                <div className="w-12 h-12 border-4 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-[#02040a] text-[#e6edf3] font-outfit overflow-hidden">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="w-72 bg-white/3 backdrop-blur-3xl border-r border-white/5 flex flex-col p-6 z-20"
            >
                <div className="flex items-center gap-3 mb-10 px-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                        <span className="text-black font-black text-xl italic">I</span>
                    </div>
                    <span className="text-xl font-bold tracking-tight">ISDN Portal</span>
                </div>

                <nav className="flex-1 space-y-2">
                    {filteredNavItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-white/5 transition-all text-zinc-400 hover:text-cyan-400 group"
                        >
                            <item.icon size={20} className="group-hover:scale-110 transition-transform" />
                            <span className="font-medium text-sm">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="pt-6 border-t border-white/5">
                    <div className="flex items-center gap-3 px-2 mb-6">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-zinc-800 to-zinc-700 border border-white/10 flex items-center justify-center text-xs font-bold text-cyan-400">
                            {user.email?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold truncate w-32">{user.email?.split('@')[0]}</span>
                            <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{role || 'User'}</span>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-red-500/10 text-zinc-500 hover:text-red-400 transition-all font-medium text-sm"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col relative overflow-hidden">
                {/* Header */}
                <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 bg-white/1 backdrop-blur-md z-10">
                    <div className="relative w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search anything..."
                            className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 pl-12 pr-4 outline-none focus:border-cyan-400/30 transition-all text-sm"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <NotificationCenter />
                    </div>
                </header>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                    {children}
                </div>
            </main>

            {/* Background Decorative Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[150px] -z-10" />
            <div className="absolute bottom-0 left-72 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px] -z-10" />
        </div>
    );
}
