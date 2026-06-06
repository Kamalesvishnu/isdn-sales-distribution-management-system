"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User,
    Mail,
    Lock,
    ArrowRight,
    ShoppingBag,
    ShieldCheck,
    CheckCircle2,
    Store,
    Phone,
    MapPin
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { AlertCircle } from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        businessName: "",
        phone: "",
        address: ""
    });

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }
        setError(null);
        setStep(2);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (!auth || !db) {
            setError("Firebase is not initialized. Registration unavailable.");
            setLoading(false);
            return;
        }

        try {
            // 0. Client-side Validation
            if (formData.password.length < 6) {
                setError("Password must be at least 6 characters long.");
                setLoading(false);
                return;
            }

            // 1. Create User in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );
            const user = userCredential.user;

            // 2. Create User Profile in Firestore
            await setDoc(doc(db, "users", user.uid), {
                name: formData.name,
                email: formData.email,
                role: "customer",
                businessName: formData.businessName,
                phone: formData.phone,
                address: formData.address,
                createdAt: serverTimestamp(),
                lastLogin: serverTimestamp()
            });

            // 3. Create entry in customers collection for easier querying
            await setDoc(doc(db, "customers", user.uid), {
                userId: user.uid,
                name: formData.name,
                businessName: formData.businessName,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                type: "Retailer", // Default type
                status: "Active",
                createdAt: serverTimestamp()
            });

            setLoading(false);
            setStep(3);
            setTimeout(() => {
                router.push("/login/customer");
            }, 3000);
        } catch (err: unknown) {
            console.error("Registration failed:", err);
            const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred during registration.";
            setError(errorMessage);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#02040a] text-white flex items-center justify-center p-6 relative overflow-hidden font-outfit">
            {/* Background elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[100px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[100px] rounded-full" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg relative z-10"
            >
                {/* Logo Section */}
                <div className="flex flex-col items-center mb-10 text-center">
                    <div className="w-16 h-16 bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-cyan-500/20 mb-4">
                        <ShoppingBag size={32} className="text-white italic" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tighter">ISDN <span className="text-cyan-400">Retail</span></h1>
                    <p className="text-zinc-500 text-sm font-medium mt-2">Join the island&apos;s most advanced distribution network</p>
                </div>

                {/* Progress Bar */}
                <div className="flex gap-2 mb-8">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step >= i ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'bg-white/5'}`} />
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.form
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            onSubmit={handleNext}
                            className="glass-card p-8 space-y-6 border border-white/5 shadow-2xl"
                        >
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3 px-4 rounded-xl flex items-center gap-3 font-semibold">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}
                            <div className="space-y-4">
                                <h2 className="text-xl font-black tracking-tight">Account Essentials</h2>
                                <div className="space-y-4">
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={20} />
                                        <input
                                            required
                                            type="text"
                                            placeholder="Full Name"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={20} />
                                        <input
                                            required
                                            type="email"
                                            placeholder="Email Address"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={20} />
                                        <input
                                            required
                                            type="password"
                                            placeholder="Password"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-gradient-to-r from-cyan-400 to-blue-600 text-[#02040a] font-black py-4 rounded-xl shadow-xl shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                            >
                                Next Step
                                <ArrowRight size={20} />
                            </button>
                        </motion.form>
                    )}

                    {step === 2 && (
                        <motion.form
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            onSubmit={handleRegister}
                            className="glass-card p-8 space-y-6 border border-white/5 shadow-2xl"
                        >
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3 px-4 rounded-xl flex items-center gap-3 font-semibold">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}
                            <div className="space-y-4">
                                <h2 className="text-xl font-black tracking-tight">Business Profile</h2>
                                <div className="space-y-4">
                                    <div className="relative group">
                                        <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={20} />
                                        <input
                                            required
                                            type="text"
                                            placeholder="Business Name"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                            value={formData.businessName}
                                            onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                                        />
                                    </div>
                                    <div className="relative group">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={20} />
                                        <input
                                            required
                                            type="tel"
                                            placeholder="Contact Phone"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div className="relative group">
                                        <MapPin className="absolute left-4 top-4 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={20} />
                                        <textarea
                                            required
                                            placeholder="Delivery Address"
                                            rows={3}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium resize-none"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="flex-1 bg-white/5 border border-white/10 text-white font-black py-4 rounded-xl hover:bg-white/10 transition-all shadow-lg"
                                >
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-[2] bg-gradient-to-r from-cyan-400 to-blue-600 text-[#02040a] font-black py-4 rounded-xl shadow-xl shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {loading ? (
                                        <div className="w-6 h-6 border-4 border-[#02040a]/30 border-t-[#02040a] rounded-full animate-spin" />
                                    ) : (
                                        <>Register Account <ShieldCheck size={20} /></>
                                    )}
                                </button>
                            </div>
                        </motion.form>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-card p-12 text-center space-y-6 border border-white/5 shadow-2xl shadow-cyan-500/10"
                        >
                            <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto text-[#02040a] shadow-xl shadow-emerald-500/30">
                                <CheckCircle2 size={48} />
                            </div>
                            <h2 className="text-3xl font-black tracking-tight italic">Success!</h2>
                            <p className="text-zinc-500 font-medium">Your retail account for <span className="text-cyan-400 font-bold">{formData.businessName}</span> has been created. Redirecting to login...</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {step < 3 && (
                    <div className="mt-8 text-center text-zinc-500 text-sm font-medium">
                        Already have an account? <Link href="/login" className="text-cyan-400 font-bold hover:underline">Sign In</Link>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
