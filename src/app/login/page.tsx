"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Users, ShoppingBag } from "lucide-react";
import Link from "next/link";

export default function LoginRedirect() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative bg-[#02040a] overflow-hidden">
            <div className="bg-mesh" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="glass-card w-full max-w-2xl p-12 z-10"
            >
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-4">Choose Your Portal</h1>
                    <p className="text-zinc-400 text-lg">Access the ISDN Sales Distribution System</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Customer Portal */}
                    <Link href="/login/customer">
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="glass-card p-8 cursor-pointer border-2 border-transparent hover:border-green-400/30 transition-all group"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mb-6 shadow-lg shadow-green-500/20 group-hover:scale-110 transition-transform">
                                <ShoppingBag size={32} className="text-black" />
                            </div>
                            <h3 className="text-2xl font-black mb-3">Customer Portal</h3>
                            <p className="text-zinc-400 text-sm mb-6">
                                Place orders, track deliveries, and manage your account
                            </p>
                            <div className="flex items-center gap-2 text-green-400 font-bold group-hover:gap-3 transition-all">
                                Continue
                                <ArrowRight size={18} />
                            </div>
                        </motion.div>
                    </Link>

                    {/* Staff Portal */}
                    <Link href="/login/staff">
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="glass-card p-8 cursor-pointer border-2 border-transparent hover:border-cyan-400/30 transition-all group"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center mb-6 shadow-lg shadow-cyan-500/20 group-hover:scale-110 transition-transform">
                                <Users size={32} className="text-black" />
                            </div>
                            <h3 className="text-2xl font-black mb-3">Staff Portal</h3>
                            <p className="text-zinc-400 text-sm mb-6">
                                Management and operations access for all staff roles
                            </p>
                            <div className="flex items-center gap-2 text-cyan-400 font-bold group-hover:gap-3 transition-all">
                                Continue
                                <ArrowRight size={18} />
                            </div>
                        </motion.div>
                    </Link>
                </div>

                <div className="mt-8 text-center text-sm text-zinc-500">
                    <p>All demo accounts use password: <span className="font-bold text-cyan-400">demo123</span></p>
                </div>
            </motion.div>
        </div>
    );
}
