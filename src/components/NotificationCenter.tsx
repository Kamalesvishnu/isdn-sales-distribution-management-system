"use client";

import { useEffect, useState } from "react";
import { Bell, X, CheckCircle2, Truck, AlertTriangle, CreditCard, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { simulation, Notification } from "@/lib/simulation";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, or, limit } from "firebase/firestore";

export default function NotificationCenter() {
    const { role, user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    // Real-time Firestore notifications
    useEffect(() => {
        if (!db || !role) return;

        const safeRole = (role || "customer").toLowerCase();
        let q;
        if (safeRole === "admin") {
            q = query(
                collection(db, "notifications"),
                orderBy("timestamp", "desc"),
                limit(20)
            );
        } else {
            q = query(
                collection(db, "notifications"),
                or(
                    where("role", "in", [safeRole, "broadcast", null]),
                    where("userId", "==", user?.uid || "guest")
                ),
                orderBy("timestamp", "desc"),
                limit(20)
            );
        }

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const notes = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Notification));
            setNotifications(notes);
            setUnreadCount(notes.filter(n => !n.read).length);
        }, (error) => {
            console.error("🔥 Notification listener failed. If the error mentions a missing index, please click the link in the error message to create it:", error);
            // Fallback to simulation if Firestore fails
            const allNotes = simulation.getNotifications();
            const myNotes = allNotes.filter(n => !n.role || n.role === role);
            setNotifications(myNotes);
        });

        return () => unsubscribe();
    }, [role]);

    const markAsRead = async (id: string) => {
        if (db) {
            try {
                const noteRef = doc(db, "notifications", id);
                await updateDoc(noteRef, { read: true });
                return;
            } catch (e) {
                console.error("Failed to mark notification as read in Firestore:", e);
            }
        }
        simulation.markNotificationRead(id);
    };

    const getIcon = (type: Notification['type']) => {
        switch (type) {
            case "order": return <ShoppingBag size={16} className="text-blue-400" />;
            case "delivery": return <Truck size={16} className="text-amber-400" />;
            case "payment": return <CreditCard size={16} className="text-emerald-400" />;
            case "alert": return <AlertTriangle size={16} className="text-red-400" />;
            case "success": return <CheckCircle2 size={16} className="text-green-400" />;
            default: return <Bell size={16} className="text-zinc-400" />;
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-zinc-400 hover:text-white"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-pulse" />
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 top-12 w-80 sm:w-96 bg-[#0a0c10] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[80vh]"
                        >
                            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/2">
                                <h3 className="font-bold text-sm tracking-wide">Notifications</h3>
                                <button onClick={() => setIsOpen(false)} className="text-zinc-500 hover:text-white">
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
                                {notifications.length === 0 ? (
                                    <div className="py-12 text-center">
                                        <Bell size={32} className="mx-auto text-zinc-700 mb-3" />
                                        <p className="text-xs text-zinc-500 font-medium">No new notifications</p>
                                    </div>
                                ) : (
                                    notifications.map((note) => (
                                        <motion.div
                                            key={note.id}
                                            layout
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className={`p-3 rounded-xl border border-white/5 relative group transition-all ${note.read ? 'bg-transparent text-zinc-500' : 'bg-white/5 text-white'}`}
                                        >
                                            <div className="flex gap-3">
                                                <div className={`mt-0.5 p-2 rounded-lg bg-black/40 h-fit ${note.read ? 'opacity-50' : 'opacity-100'}`}>
                                                    {getIcon(note.type)}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <h4 className={`text-xs font-bold mb-0.5 ${note.read ? 'text-zinc-500' : 'text-white'}`}>{note.title}</h4>
                                                        {!note.read && <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full mt-1.5" />}
                                                    </div>
                                                    <p className="text-[10px] leading-relaxed opacity-80 mb-2">{note.message}</p>
                                                    <div className="flex justify-between items-center mt-2 border-t border-white/5 pt-2">
                                                        <span className="text-[9px] font-medium opacity-50">{new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        {!note.read && (
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); markAsRead(note.id); }}
                                                                className="text-[9px] font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-wider"
                                                            >
                                                                Mark Read
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
