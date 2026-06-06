"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Mail,
    Lock,
    ArrowRight,
    ShieldCheck,
    AlertCircle,
    Users,
    Store,
    Truck,
    Package,
    Landmark
} from "lucide-react";
import { motion } from "framer-motion";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const STAFF_ROLES = [
    { value: "admin", label: "System Administrator", icon: ShieldCheck, color: "from-cyan-400 to-blue-500" },
    { value: "rep", label: "Sales Representative", icon: Store, color: "from-cyan-500 to-emerald-400" },
    { value: "clerk", label: "RDC Inventory Clerk", icon: Package, color: "from-orange-400 to-amber-500" },
    { value: "logistics", label: "Logistics Officer", icon: Truck, color: "from-purple-400 to-pink-500" },
    { value: "driver", label: "Delivery Driver", icon: Truck, color: "from-blue-400 to-indigo-500" },
    { value: "accounts", label: "Accounts Officer", icon: Landmark, color: "from-yellow-400 to-orange-500" },
];

export default function StaffLoginPage() {
    const { loginAsDemo } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [selectedRole, setSelectedRole] = useState("admin");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Check if it's any valid demo staff account
        const DEMO_EMAILS: Record<string, string> = {
            "admin": "admin@isdn.com",
            "rep": "rep@isdn.com",
            "clerk": "clerk@isdn.com",
            "logistics": "logistics@isdn.com",
            "driver": "driver@isdn.com",
            "accounts": "accounts@isdn.com",
            "customer": "customer@isdn.com"
        };
        const demoEmailList = Object.values(DEMO_EMAILS);

        // Decouple role selection from demo check for better UX
        // If password is demo123, check if the email belongs to any staff demo account
        if (password === "demo123" && demoEmailList.includes(email.toLowerCase())) {
            // Determine role from email if it doesn't match selectedRole
            let finalRole = selectedRole;
            if (email === "admin@isdn.com") finalRole = "admin";
            else if (email === "rep@isdn.com") finalRole = "rep";
            else if (email === "clerk@isdn.com") finalRole = "clerk";
            else if (email === "logistics@isdn.com") finalRole = "logistics";
            else if (email === "driver@isdn.com") finalRole = "driver";
            else if (email === "accounts@isdn.com") finalRole = "accounts";
            else if (email === "customer@isdn.com") finalRole = "customer";

            loginAsDemo({ email: email, uid: `demo-${finalRole}` } as any, finalRole);

            if (finalRole === "driver") {
                router.push("/mobile/deliveries");
            } else if (finalRole === "customer") {
                router.push("/orders/new");
            } else {
                router.push("/dashboard");
            }
            setLoading(false);
            return;
        }

        // Only try Firebase if configured (check if auth exists and has apiKey)
        if (auth && auth.app.options.apiKey) {
            try {
                await signInWithEmailAndPassword(auth, email, password);
                router.push("/dashboard");
                setLoading(false);
                return;
            } catch (err: unknown) {
                const code = (err as { code?: string })?.code || (err as Error)?.message;
                console.warn("Firebase Auth Error:", code);
                setError("Invalid credentials. Please use a valid demo account (e.g. admin@isdn.com / demo123).");
                setLoading(false);
                return;
            }
        }

        // Firebase not configured
        setError(`Please use demo account: ${DEMO_EMAILS[selectedRole as keyof typeof DEMO_EMAILS] || "admin@isdn.com"} / demo123`);
        setLoading(false);
    };

    const currentRoleConfig = STAFF_ROLES.find(r => r.value === selectedRole) || STAFF_ROLES[0];
    const RoleIcon = currentRoleConfig.icon;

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
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${currentRoleConfig.color} flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/20`}>
                        <RoleIcon size={32} className="text-black" />
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2">Staff Portal</h1>
                    <p className="text-zinc-400 text-sm font-medium">Management & Operations Access</p>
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
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Select Role</label>
                        <div className="relative group">
                            <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors z-10 pointer-events-none" size={18} />
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/10 transition-all text-sm font-bold cursor-pointer appearance-none"
                            >
                                {STAFF_ROLES.map(role => (
                                    <option key={role.value} value={role.value} className="bg-[#02040a] text-white">
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="staff@isdn.com"
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/10 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/10 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-cyan-400 text-[#02040a] font-black py-4 rounded-xl shadow-xl shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading ? <div className="w-5 h-5 border-2 border-[#02040a]/30 border-t-[#02040a] rounded-full animate-spin" /> : <>Sign In <ArrowRight size={20} /></>}
                    </button>

                    <div className="text-center text-sm font-medium text-zinc-500">
                        <Link href="/login/customer" className="text-zinc-400 hover:text-white transition-colors">Customer Login →</Link>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t border-white/5">
                    <button
                        onClick={() => {
                            const demoEmails: Record<string, string> = {
                                "admin": "admin@isdn.com",
                                "rep": "rep@isdn.com",
                                "clerk": "clerk@isdn.com",
                                "logistics": "logistics@isdn.com",
                                "driver": "driver@isdn.com",
                                "accounts": "accounts@isdn.com",
                            };
                            setEmail(demoEmails[selectedRole]);
                            setPassword("demo123");
                        }}
                        className="w-full py-3 rounded-xl border border-white/10 text-white/40 hover:text-white hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-widest"
                    >
                        Use Demo Account for {currentRoleConfig.label}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
