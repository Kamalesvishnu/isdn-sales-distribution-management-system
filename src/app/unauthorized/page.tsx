"use client";

import { motion } from "framer-motion";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function UnauthorizedPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-[#02040a] text-white flex items-center justify-center p-6 bg-mesh">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card max-w-md w-full p-10 text-center space-y-8 border-red-500/20 shadow-2xl"
            >
                <div className="flex justify-center">
                    <div className="w-20 h-20 rounded-3xl bg-red-500/10 flex items-center justify-center text-red-500 ring-4 ring-red-500/5">
                        <ShieldAlert size={40} />
                    </div>
                </div>

                <div className="space-y-2">
                    <h1 className="text-3xl font-black tracking-tight">Access Denied</h1>
                    <p className="text-zinc-400 font-medium leading-relaxed">
                        Your account does not have the necessary permissions to access this restricted section of the ISDN Portal.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 pt-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 py-4 rounded-2xl font-bold transition-all active:scale-95"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                    <Link
                        href="/"
                        className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/20 text-red-400 hover:from-red-500/30 hover:to-orange-500/30 py-4 rounded-2xl font-black transition-all active:scale-95"
                    >
                        <Home size={18} />
                        Return Home
                    </Link>
                </div>

                <div className="pt-6 border-t border-white/5 text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600">
                    Security Protocol • ISDN 2026
                </div>
            </motion.div>
        </div>
    );
}
