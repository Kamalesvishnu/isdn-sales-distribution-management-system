"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MapPin, Navigation, Package, Camera, CheckCircle2, Clock, MoreVertical, X, Upload } from "lucide-react";
import { simulation, Delivery } from "@/lib/simulation";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { FirebaseService } from "@/lib/firebaseService";

export default function DriverDeliveriesPage() {
    const [activeTab, setActiveTab] = useState("active");
    const [selectedJob, setSelectedJob] = useState<Delivery | null>(null);
    const [showCamera, setShowCamera] = useState(false);
    const [jobs, setJobs] = useState<Delivery[]>([]);

    useEffect(() => {
        if (db) {
            const q = query(collection(db, "deliveries")); // In real app, filter for driver
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const firebaseJobs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Delivery));
                if (firebaseJobs.length > 0) {
                    setJobs(firebaseJobs);
                } else {
                    setJobs(simulation.getDeliveries());
                }
            }, (error) => {
                console.warn("Firestore access violation in Mobile View (Defaulting to Simulation):", error);
                setJobs(simulation.getDeliveries());
            });
            return () => unsubscribe();
        } else {
            const loadJobs = () => {
                setJobs(simulation.getDeliveries());
            };
            loadJobs();
            const interval = setInterval(loadJobs, 2000);
            return () => clearInterval(interval);
        }
    }, []);

    const handleComplete = async () => {
        if (!selectedJob) return;

        if (db) {
            try {
                const deliveryRef = doc(db, "deliveries", selectedJob.id);
                await updateDoc(deliveryRef, {
                    status: "Delivered",
                    deliveredAt: serverTimestamp(),
                    progress: 100
                });

                if (selectedJob.orderId) {
                    const orderRef = doc(db, "orders", selectedJob.orderId);
                    await updateDoc(orderRef, { status: "Delivered" });
                }

                await FirebaseService.logAction("DELIVERY_COMPLETE", {
                    deliveryId: selectedJob.id,
                    orderId: selectedJob.orderId
                });

                await FirebaseService.addNotification({
                    type: "success",
                    title: "Delivery Completed",
                    message: `Order ${selectedJob.orderId} has been successfully delivered.`,
                    role: "customer",
                    userId: "TODO_LINK_AUTH_UID"
                });

                await FirebaseService.addNotification({
                    type: "delivery",
                    title: "Status Update",
                    message: `Delivery ${selectedJob.id} marked as DELIVERED by driver.`,
                    role: "logistics"
                });
            } catch (e) {
                console.error("Firebase update failed:", e);
            }
        }

        simulation.updateDeliveryStatus(selectedJob.id, "Delivered");
        if (selectedJob.orderId) {
            simulation.updateOrderStatus(selectedJob.orderId, "Delivered");
        }

        setShowCamera(false);
        alert("Photo captured & POD Uploaded!");
        setSelectedJob(null);
    };

    const filteredJobs = jobs.filter(job =>
        activeTab === "active" ? job.status !== "Delivered" : job.status === "Delivered"
    );

    return (
        <div className="space-y-6">
            {/* Status Tabs */}
            <div className="flex bg-white/5 p-1 rounded-xl">
                <button
                    onClick={() => setActiveTab("active")}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === "active" ? 'bg-cyan-400 text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                >
                    Active Route
                </button>
                <button
                    onClick={() => setActiveTab("completed")}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === "completed" ? 'bg-emerald-400 text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                >
                    Completed
                </button>
            </div>

            {/* Jobs List */}
            <div className="space-y-4">
                {filteredJobs.length === 0 ? (
                    <div className="py-20 text-center opacity-30 px-6">
                        <Package size={48} className="mx-auto mb-4" />
                        <p className="font-bold text-sm">No {activeTab} deliveries found for today.</p>
                    </div>
                ) : filteredJobs.map((job, i) => (
                    <motion.div
                        key={job.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => setSelectedJob(job)}
                        className={`glass-card active:scale-[0.98] transition-transform overflow-hidden relative ${job.status === 'On Route' || job.status === 'OutForDelivery' ? 'border-cyan-400/30' : ''}`}
                    >
                        {(job.status === 'On Route' || job.status === 'OutForDelivery') && (
                            <div className="absolute top-0 right-0 px-3 py-1 bg-cyan-400 text-black text-[10px] font-black uppercase tracking-widest rounded-bl-xl">
                                Current Stop
                            </div>
                        )}

                        <div className="p-5">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-black text-lg text-white mb-1">{job.customer || "Unknown Customer"}</h3>
                                    <p className="text-zinc-400 text-xs flex items-center gap-1">
                                        <MapPin size={12} className="text-cyan-400" />
                                        {job.route ? job.route.split('->')[1] : "Address TBD"}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-xs font-black text-white">{job.etd || "ASAP"}</span>
                                    <span className="text-[10px] uppercase text-zinc-500">ETA</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 py-4 border-t border-b border-white/5 my-2">
                                <div className="flex-1">
                                    <span className="text-[10px] uppercase text-zinc-600 font-bold block mb-1">Items</span>
                                    <span className="text-sm font-bold text-white flex items-center gap-1"><Package size={14} className="text-purple-400" /> {job.items || 1} Packages</span>
                                </div>
                                <div className="flex-1 border-l border-white/5 pl-4">
                                    <span className="text-[10px] uppercase text-zinc-600 font-bold block mb-1">Type</span>
                                    <span className="text-sm font-bold text-white flex items-center gap-1"><Navigation size={14} className="text-emerald-400" /> {job.type || "Standard"}</span>
                                </div>
                            </div>

                            {activeTab === 'active' && (
                                <div className="flex gap-3 mt-4">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); window.open(`tel:+94771234567`); }}
                                        className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 text-white font-bold text-xs uppercase active:bg-white/10"
                                    >
                                        <Phone size={16} className="text-zinc-400" /> Call
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); alert("Starting Navigation..."); }}
                                        className="flex-[2] py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 text-black font-black text-xs uppercase active:scale-95 transition-transform"
                                    >
                                        <Navigation size={16} fill="black" /> Navigate
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Job Details Modal */}
            <AnimatePresence>
                {selectedJob && (
                    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedJob(null)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="bg-[#0b0c15] w-full max-w-md rounded-t-3xl sm:rounded-3xl border-t sm:border border-white/10 z-10 max-h-[90vh] overflow-y-auto"
                        >
                            <div className="sticky top-0 bg-[#0b0c15]/95 backdrop-blur-xl p-6 border-b border-white/5 flex justify-between items-center z-10">
                                <div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 mb-1 block">Order Details</span>
                                    <h2 className="text-xl font-black">{selectedJob.id}</h2>
                                </div>
                                <button onClick={() => setSelectedJob(null)} className="p-2 bg-white/5 rounded-full text-zinc-400">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-6 space-y-8">
                                <div className="space-y-4">
                                    <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">Customer Info</h3>
                                    <div className="glass-card p-4 space-y-3">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white font-black text-lg">
                                                {(selectedJob.customer || "C").charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-lg leading-tight">{selectedJob.customer || "Unknown Customer"}</p>
                                                <p className="text-zinc-400 text-sm">{selectedJob.route || "No Address"}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 pt-2">
                                            <button className="flex-1 py-2 bg-white/5 rounded-lg text-xs font-bold uppercase text-zinc-300">Message</button>
                                            <button className="flex-1 py-2 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-bold uppercase">Call Now</button>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">Actions</h3>
                                    {activeTab === "completed" ? (
                                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-400">
                                            <CheckCircle2 size={24} />
                                            <span className="font-bold">Delivery Completed</span>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-3">
                                            <button className="py-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-white/10 active:scale-95 transition-all">
                                                <X size={24} className="text-red-400" />
                                                <span className="text-[10px] font-black uppercase text-zinc-400">Report Issue</span>
                                            </button>
                                            <button
                                                onClick={() => setShowCamera(true)}
                                                className="py-4 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex flex-col items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-black"
                                            >
                                                <CheckCircle2 size={24} strokeWidth={3} />
                                                <span className="text-[10px] font-black uppercase">Mark Delivered</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Simulated Camera/POD View */}
            <AnimatePresence>
                {showCamera && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] bg-black flex flex-col"
                    >
                        <div className="flex-1 relative">
                            {/* Camera Viewfinder Mock */}
                            <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
                                <span className="text-zinc-600 font-black uppercase tracking-widest text-sm">Camera Feed Active</span>
                            </div>
                            <div className="absolute inset-x-8 top-1/4 bottom-1/4 border-2 border-white/30 rounded-3xl" />
                            <button onClick={() => setShowCamera(false)} className="absolute top-6 left-6 p-4 rounded-full bg-black/50 text-white">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="h-40 bg-black flex items-center justify-around px-8 pb-8">
                            <div className="w-12" /> {/* Spacer */}
                            <button onClick={handleComplete} className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center p-1">
                                <div className="w-full h-full bg-white rounded-full active:scale-90 transition-transform" />
                            </button>
                            <button className="p-4 text-white/50">
                                <Upload size={24} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
