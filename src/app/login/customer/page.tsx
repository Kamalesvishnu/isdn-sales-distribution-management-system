"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Mail,
    Lock,
    ArrowRight,
    UserCircle,
    AlertCircle,
    ShoppingBag
} from "lucide-react";
import { motion } from "framer-motion";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CartService } from "@/lib/cart";

export default function CustomerLoginPage() {
    const { loginAsDemo } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Helper to handle post-login logic
        const finalizeLogin = async () => {
            const pendingProduct = CartService.getPendingAction();
            if (pendingProduct) {
                CartService.addToCart(pendingProduct);
                CartService.clearPendingAction();
                router.push("/orders/new");
            } else {
                router.push("/dashboard");
            }
            setLoading(false);
        };

        // 1. Try Real Firebase Auth First
        if (auth && auth.app.options.apiKey) {
            try {
                await signInWithEmailAndPassword(auth, email, password);
                await finalizeLogin();
                return;
            } catch (err: unknown) {
                console.warn("Real auth failed, attempting demo bypass...", err);
            }
        }

        // 2. Demo/Mock Mode Fallback
        if (email === "customer@isdn.com" && password === "demo123") {
            loginAsDemo({ email: "customer@isdn.com", uid: "demo-customer" } as any, "customer");
            await finalizeLogin();
            return;
        }

        // 3. Final Error
        setError("Please use demo account: customer@isdn.com / demo123");
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative bg-[#02040a] overflow-hidden">
            <div className="bg-mesh" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="glass-card w-full max-w-md p-8 pt-12 z-10"
            >
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mb-4 shadow-lg shadow-green-500/20">
                        <ShoppingBag size={32} className="text-black" />
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2">Customer Portal</h1>
                    <p className="text-zinc-400 text-sm font-medium">Access your orders and track deliveries</p>
                </div>

                <form className="space-y-6" onSubmit={handleLogin}>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3 px-4 rounded-xl flex items-center gap-3 font-semibold"
                        >
                            <AlertCircle size={16} />
                            {error}
                        </motion.div>
                    )}

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-green-400 transition-colors" size={18} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your@email.com"
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-green-400/50 focus:ring-4 focus:ring-green-400/10 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-green-400 transition-colors" size={18} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-green-400/50 focus:ring-4 focus:ring-green-400/10 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-green-400 to-emerald-500 text-[#02040a] font-black py-4 rounded-xl shadow-xl shadow-green-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading ? <div className="w-5 h-5 border-2 border-[#02040a]/30 border-t-[#02040a] rounded-full animate-spin" /> : <>Sign In <ArrowRight size={20} /></>}
                    </button>

                    <div className="text-center text-sm font-medium text-zinc-500 space-y-2">
                        <div>
                            Don&apos;t have an account? <Link href="/register" className="text-green-400 font-bold hover:underline">Register Now</Link>
                        </div>
                        <div>
                            <Link href="/login/staff" className="text-zinc-400 hover:text-white transition-colors">Staff Login →</Link>
                        </div>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t border-white/5">
                    <button
                        onClick={() => {
                            setEmail("customer@isdn.com");
                            setPassword("demo123");
                        }}
                        className="w-full py-3 rounded-xl border border-white/10 text-white/40 hover:text-white hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-widest"
                    >
                        Use Demo Account
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
