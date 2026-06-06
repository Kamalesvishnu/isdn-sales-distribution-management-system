"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
    Truck,
    MapPin,
    Search,
    Filter,
    Navigation,
    Clock,
    User,
    ChevronRight,
    ArrowUpRight,
    MoreVertical,
    CheckCircle2,
    Shield,
    UserPlus,
    XCircle,
    CheckSquare,
    Camera,
    Package
} from "lucide-react";
import { simulation, Order, Delivery } from "@/lib/simulation";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, doc, updateDoc, setDoc, serverTimestamp, addDoc, where, orderBy } from "firebase/firestore";
import { FirebaseService } from "@/lib/firebaseService";

export default function DeliveriesPage() {
    const { role, user } = useAuth();
    const [showAssignModal, setShowAssignModal] = useState<Order | null>(null);
    const [showPODModal, setShowPODModal] = useState<string | null>(null);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [pendingOrders, setPendingOrders] = useState<Order[]>([]);

    const DRIVERS = ["Kasun Perera", "Arjun Silva", "Nuwan Bandara", "Saman Kumara", "Vimukthi Rajapaksa"];

    // Load Data via Real-time Listeners
    useEffect(() => {
        if (!db || !role || !user) return;

        // 1. Deliveries Listener
        let dlvQuery;
        if (role === "admin" || role === "logistics") {
            dlvQuery = query(collection(db, "deliveries"), orderBy("timestamp", "desc"));
        } else if (role === "customer") {
            dlvQuery = query(collection(db, "deliveries"), where("customerId", "==", user.uid), orderBy("timestamp", "desc"));
        } else if (role === "driver") {
            dlvQuery = query(collection(db, "deliveries"), where("status", "in", ["Departing", "On Route", "OutForDelivery", "Arrived"]), orderBy("timestamp", "desc"));
        } else {
            return;
        }

        const unsubscribeDeliveries = onSnapshot(dlvQuery, (snapshot) => {
            const allDlv = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Delivery));
            setDeliveries(allDlv);
        }, (error) => {
            console.error("🔥 Deliveries listener failed:", error);
            setDeliveries([]);
        });

        // 2. Pending Orders Listener (for dispatching) - Only for Logistics/Admin
        let unsubscribeOrders = () => { };
        if (role === "admin" || role === "logistics") {
            const orderQuery = query(collection(db, "orders"), where("status", "==", "Pending"));
            unsubscribeOrders = onSnapshot(orderQuery, (snapshot) => {
                const allOrders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
                setPendingOrders(allOrders);
            }, (error) => {
                console.error("🔥 Pending orders listener failed:", error);
                setPendingOrders([]);
            });
        }

        return () => {
            unsubscribeDeliveries();
            unsubscribeOrders();
        };
    }, [role, user]);

    const handleAssignDriver = async (driver: string) => {
        if (!showAssignModal || !db) return;

        try {
            // 1. Create Delivery in Firestore
            const deliveryRef = doc(collection(db, "deliveries"));
            await setDoc(deliveryRef, {
                orderId: showAssignModal.id,
                driver: driver,
                route: `${showAssignModal.rdc} -> ${showAssignModal.customer}`,
                status: "Departing",
                progress: 0,
                etd: "18:00 PM",
                type: showAssignModal.type || "Standard",
                customer: showAssignModal.customer,
                items: showAssignModal.items,
                timestamp: serverTimestamp()
            });

            // 2. Update Order Status in Firestore
            const orderRef = doc(db, "orders", showAssignModal.id);
            await updateDoc(orderRef, { status: "OutForDelivery" });

            // 3. Notify Driver
            await FirebaseService.addNotification({
                type: "delivery",
                title: "New Task Assigned",
                message: `Delivery for ${showAssignModal.id} assigned to you.`,
                role: "driver"
            });

            // 4. Log Action
            await FirebaseService.logAction("ASSIGN_DRIVER", {
                orderId: showAssignModal.id,
                driver
            });

            setShowAssignModal(null);
        } catch (error) {
            console.error("Failed to assign driver:", error);
            alert("Error connecting to Firestore.");
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "On Route":
            case "OutForDelivery": return "text-cyan-400 border-cyan-500/20 bg-cyan-500/10";
            case "Departing": return "text-purple-400 border-purple-500/20 bg-purple-500/10";
            case "Arrived":
            case "Delivered": return "text-emerald-400 border-emerald-500/20 bg-emerald-500/10";
            case "Delayed": return "text-red-400 border-red-500/20 bg-red-500/10";
            default: return "text-zinc-400 border-zinc-500/20 bg-zinc-500/10";
        }
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">Logistics Suite</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight">Delivery Tracking</h1>
                </div>
                {(role === "logistics" || role === "admin") && (
                    <button
                        disabled={isOptimizing}
                        onClick={async () => {
                            setIsOptimizing(true);
                            try {
                                // Simulate compute-heavy optimization
                                await new Promise(resolve => setTimeout(resolve, 2000));

                                await FirebaseService.logAction("OPTIMIZE_ROUTES", {
                                    pendingOrders: pendingOrders.length,
                                    activeDeliveries: deliveries.length
                                });

                                alert(`Logistics AI successfully processed ${pendingOrders.length} orders for optimal routing.`);
                            } catch (e) {
                                console.error("Optimization failed:", e);
                            } finally {
                                setIsOptimizing(false);
                            }
                        }}
                        className={`flex items-center gap-2 font-black px-6 py-4 rounded-xl shadow-xl active:scale-95 transition-all group ${isOptimizing ? 'bg-zinc-800 text-zinc-500' : 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-purple-500/20'}`}
                    >
                        {isOptimizing ? (
                            <div className="w-5 h-5 border-2 border-zinc-500 border-t-white rounded-full animate-spin" />
                        ) : (
                            <Navigation size={20} className="group-hover:animate-pulse" />
                        )}
                        {isOptimizing ? "Processing AI Optimization..." : "Optimize Routes"}
                    </button>
                )}
            </div>

            {/* Pending Dispatch Section */}
            {(role === "logistics" || role === "admin") && pendingOrders.length > 0 && (
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400">Pending Dispatch ({pendingOrders.length})</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pendingOrders.map(order => (
                            <div key={order.id} className="glass-card p-4 flex items-center justify-between border-l-4 border-l-amber-400">
                                <div>
                                    <span className="font-black text-white block">{order.id}</span>
                                    <span className="text-xs text-zinc-400">{order.customer} • {order.items} Items</span>
                                </div>
                                <button
                                    onClick={() => setShowAssignModal(order)}
                                    className="px-4 py-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-black uppercase hover:bg-amber-500 hover:text-black transition-all"
                                >
                                    Assign Driver
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Tracking Map Simulation Placeholder */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card h-[300px] relative overflow-hidden group"
            >
                <div className="absolute inset-0 bg-[#02040a]">
                    <div className="absolute inset-x-0 top-0 h-px bg-white/5" />
                    <div className="absolute inset-y-0 left-0 w-px bg-white/5" />
                    {/* Grid Pattern */}
                    <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

                    {/* Animated Lines/Route simulation */}
                    <div className="absolute top-1/2 left-1/4 w-1/2 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent blur-sm" />
                    <div className="absolute top-1/2 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_cyan]" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center animate-pulse">
                            <Truck size={32} className="text-cyan-400" />
                        </div>
                        <span className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500">Live Global Tracking System</span>
                    </div>
                </div>
                <div className="absolute bottom-6 left-6 p-4 glass-card border-cyan-400/20">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">{deliveries.length} Trucks Active</span>
                    </div>
                </div>
            </motion.div>

            {/* Controls */}
            <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="relative flex-1 max-w-md group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-all font-bold" size={18} />
                    <input
                        type="text"
                        placeholder="Search deliveries, drivers..."
                        className="w-full bg-white/5 border border-white/5 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/30 transition-all text-sm font-medium"
                    />
                </div>
                <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-zinc-400">
                        <Filter size={16} /> All Regions
                    </button>
                    <button className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-zinc-400">
                        <Clock size={16} /> History
                    </button>
                </div>
            </div>

            {/* Deliveries List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {deliveries.length === 0 ? (
                    <div className="col-span-full py-20 text-center opacity-30">
                        <Truck size={48} className="mx-auto mb-4" />
                        <p className="font-bold">No active deliveries</p>
                    </div>
                ) : deliveries.map((dlv, i) => (
                    <motion.div
                        key={dlv.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card group overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-400 group-hover:bg-cyan-400 group-hover:text-black transition-all">
                                        <Truck size={20} />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-black text-sm tracking-tight">{dlv.id}</span>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">{dlv.orderId}</span>
                                    </div>
                                </div>
                                <div className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusColor(dlv.status)}`}>
                                    {dlv.status}
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3">
                                    <MapPin size={16} className="text-zinc-600" />
                                    <span className="text-sm font-bold text-zinc-300">{dlv.route}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <User size={16} className="text-zinc-600" />
                                    <span className="text-sm font-bold text-zinc-300">{dlv.driver}</span>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Route Progress</span>
                                    <span className="text-[10px] font-black tracking-widest text-cyan-400">{dlv.progress || 0}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${dlv.progress || 0}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        className={`h-full rounded-full ${dlv.status === 'Delayed' ? 'bg-red-500' : 'bg-cyan-400'} shadow-[0_0_10px_rgba(34,211,238,0.3)]`}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-white/2 border-t border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Clock size={14} className="text-zinc-600" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">ETD: {dlv.etd || 'N/A'}</span>
                            </div>

                            <div className="flex items-center gap-2">
                                {(role === "driver" || role === "admin") && (dlv.status === "On Route" || dlv.status === "OutForDelivery") && (
                                    <button
                                        onClick={() => setShowPODModal(dlv.id)}
                                        className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all flex items-center gap-1.5"
                                    >
                                        <CheckSquare size={16} />
                                        <span className="text-[10px] font-black uppercase">Record POD</span>
                                    </button>
                                )}
                                <button className="p-2 hover:bg-white/5 rounded-lg transition-all text-zinc-500 hover:text-white">
                                    <MoreVertical size={18} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Assignment Modal */}
            {showAssignModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#02040a]/80 backdrop-blur-xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card w-full max-w-md p-8 space-y-8"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black italic tracking-tight uppercase">Assign Logistics Tech</h3>
                            <button onClick={() => setShowAssignModal(null)} className="text-zinc-500 hover:text-white">
                                <XCircle size={24} />
                            </button>
                        </div>
                        <div className="space-y-3">
                            {DRIVERS.map(driver => (
                                <button
                                    key={driver}
                                    onClick={() => handleAssignDriver(driver)}
                                    className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-cyan-400/30 hover:bg-white/10 transition-all text-left group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:text-cyan-400">
                                            <User size={20} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm text-white">{driver}</span>
                                            <span className="text-[10px] font-black uppercase text-zinc-600">Available Level 4 Logistics</span>
                                        </div>
                                    </div>
                                    <ArrowUpRight size={16} className="text-zinc-700" />
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </div>
            )}

            {/* POD Modal */}
            {showPODModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#02040a]/80 backdrop-blur-xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card w-full max-w-md p-8 space-y-8"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black italic tracking-tight uppercase">Proof of Delivery</h3>
                            <button onClick={() => setShowPODModal(null)} className="text-zinc-500 hover:text-white">
                                <XCircle size={24} />
                            </button>
                        </div>
                        <div className="p-8 border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center gap-4 hover:border-cyan-400/30 transition-all cursor-pointer group">
                            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-zinc-600 group-hover:text-cyan-400 group-hover:scale-110 transition-all">
                                <Camera size={32} />
                            </div>
                            <p className="text-xs font-black uppercase tracking-widest text-zinc-500">Upload Receipt Photo</p>
                        </div>
                        <div className="p-6 bg-white/5 rounded-2xl space-y-4">
                            <p className="text-[10px] font-black uppercase text-zinc-600 italic">Signature Capture</p>
                            <div className="h-24 bg-black/40 rounded-xl border border-white/5 flex items-center justify-center text-zinc-700">
                                <span className="text-[8px] font-black uppercase tracking-[0.3em]">Electronic Pad Active</span>
                            </div>
                        </div>
                        <button
                            onClick={async () => {
                                if (showPODModal && db) {
                                    try {
                                        const dlvRef = doc(db, "deliveries", showPODModal);
                                        await updateDoc(dlvRef, {
                                            status: "Delivered",
                                            progress: 100,
                                            deliveredAt: serverTimestamp()
                                        });

                                        // Also find the order and update it
                                        const dlv = deliveries.find(d => d.id === showPODModal);
                                        if (dlv) {
                                            const orderRef = doc(db, "orders", dlv.orderId);
                                            await updateDoc(orderRef, { status: "Delivered" });
                                        }

                                        await FirebaseService.logAction("DELIVERED", { deliveryId: showPODModal });
                                        setShowPODModal(null);
                                    } catch (e) {
                                        console.error("POD failed:", e);
                                    }
                                }
                            }}
                            className="w-full py-4 bg-emerald-500 text-black font-black uppercase tracking-wider rounded-xl shadow-xl shadow-emerald-500/20"
                        >
                            Sync with Cloud Base
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
