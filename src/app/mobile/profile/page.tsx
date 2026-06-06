"use client";

import { User, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function MobileProfilePage() {
    const { user, role, logout } = useAuth();

    return (
        <div className="p-4 space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col items-center">
                <div className="w-24 h-24 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/20">
                    <span className="text-3xl font-black text-white">
                        {user?.email?.charAt(0).toUpperCase() || "D"}
                    </span>
                </div>
                <h2 className="text-xl font-black text-white">{user?.email || "Driver"}</h2>
                <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-widest text-cyan-400 mt-2">
                    {role || "Driver"}
                </span>
            </div>

            <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all group">
                    <span className="text-sm font-bold text-zinc-300">Vehicle Info</span>
                    <span className="text-xs text-zinc-500">WP CAX-1234</span>
                </button>
                <button className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all group">
                    <span className="text-sm font-bold text-zinc-300">Center</span>
                    <span className="text-xs text-zinc-500">Colombo RDC</span>
                </button>
            </div>

            <button
                onClick={() => logout()}
                className="w-full py-4 mt-8 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center gap-2 text-red-400 font-bold active:bg-red-500/20 transition-all"
            >
                <LogOut size={18} />
                Sign Out
            </button>
        </div>
    );
}
