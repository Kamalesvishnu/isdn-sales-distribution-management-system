"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";

export default function RetailCustomerRedirect() {
    const router = useRouter();

    useEffect(() => {
        // Automatically redirect to the dashboard
        const timer = setTimeout(() => {
            router.push("/dashboard");
        }, 1500);
        return () => clearTimeout(timer);
    }, [router]);

    return (
        <div className="min-h-screen bg-[#02040a] text-white flex flex-col items-center justify-center p-6 font-outfit">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-6 text-center"
            >
                <div className="w-20 h-20 bg-cyan-400/20 rounded-3xl flex items-center justify-center text-cyan-400 border border-cyan-400/30 animate-pulse">
                    <ShieldAlert size={40} />
                </div>
                <div className="space-y-2">
                    <h1 className="text-3xl font-black tracking-tighter italic">Routing to Retail Portal</h1>
                    <p className="text-zinc-500 font-medium">Initializing secure access for {`"Retail Customer"`} session...</p>
                </div>
                <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 1.5 }}
                        className="h-full bg-cyan-400"
                    />
                </div>
            </motion.div>
        </div>
    );
}
