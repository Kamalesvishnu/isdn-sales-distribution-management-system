"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Truck, Map, User, Menu, Bell } from "lucide-react";
import Link from "next/link";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const { user, role, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Redirect non-drivers back to main dashboard
        if (!role) return;
        if (role !== "driver" && role !== "admin") {
            router.push("/dashboard");
        }
    }, [role, router]);

    const navItems = [
        { icon: Truck, label: "My Route", href: "/mobile/deliveries" },
        { icon: Map, label: "Map", href: "/mobile/map" },
        { icon: Bell, label: "Alerts", href: "/mobile/notifications" },
        { icon: User, label: "Profile", href: "/mobile/profile" },
    ];

    return (
        <div className="min-h-screen bg-[#02040a] text-white flex flex-col">
            <div className="bg-mesh opacity-30 fixed inset-0 z-0" />

            {/* Mobile Header */}
            <header className="h-16 bg-black/40 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 z-50 sticky top-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center font-black text-black text-xs">
                        ISDN
                    </div>
                    <span className="font-bold text-sm tracking-tight">Driver App</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Online</span>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto z-10 p-4 pb-24">
                {children}
            </main>

            {/* Bottom Navigation */}
            <nav className="h-20 bg-[#050510] border-t border-white/5 fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-2 pb-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} className="w-full">
                            <div className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition-all ${isActive ? 'text-cyan-400' : 'text-zinc-500 active:text-zinc-300'}`}>
                                <motion.div
                                    whileTap={{ scale: 0.9 }}
                                    className={`p-1.5 rounded-full ${isActive ? 'bg-cyan-400/10' : 'bg-transparent'}`}
                                >
                                    <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                                </motion.div>
                                <span className="text-[9px] font-bold uppercase tracking-wider">{item.label}</span>
                            </div>
                        </Link>
                    )
                })}
            </nav>
        </div>
    );
}
