"use client";

import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
import {
    FileText,
    Search,
    Filter,
    Download,
    Send,
    CheckCircle2,
    Clock,
    AlertCircle,
    Calendar,
    DollarSign,
    CreditCard,
    ShieldCheck,
    Loader2
} from "lucide-react";
import { simulation, Invoice } from "@/lib/simulation";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, doc, updateDoc, serverTimestamp, orderBy, where } from "firebase/firestore";
import { FirebaseService } from "@/lib/firebaseService";

export default function InvoicesPage() {
    const { role, user } = useAuth();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [filterStatus, setFilterStatus] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Load Data via Real-time Listener
    useEffect(() => {
        if (!db || !role || !user) return;

        let q;
        if (role === "admin" || role === "accounts") {
            q = query(collection(db, "invoices"), orderBy("date", "desc"));
        } else if (role === "customer") {
            q = query(collection(db, "invoices"), where("customerId", "==", user.uid), orderBy("date", "desc"));
        } else {
            return;
        }

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice));
            setInvoices(data);
            setIsRefreshing(false);
        }, (err) => {
            console.error("🔥 Invoice listener failed. Check Rules/Indexes:", err);
            // No simulation fallback
            setInvoices([]);
            setIsRefreshing(false);
        });

        return () => unsubscribe();
    }, [role, user]);

    const handlePayment = async (id: string, amount: number) => {
        if (!confirm(`Proceed to pay Rs. ${amount.toLocaleString()} for Invoice ${id}?`)) return;

        setIsRefreshing(true);
        try {
            if (db) {
                const invRef = doc(db, "invoices", id);
                await updateDoc(invRef, {
                    status: "Paid",
                    paidAt: serverTimestamp()
                });

                // Log Action (Backend sync)
                await FirebaseService.logAction("PAYMENT_SUCCESS", { invoiceId: id, amount });

                // Notify both roles
                await FirebaseService.addNotification({
                    type: "payment",
                    title: "Payment Confirmed",
                    message: `Payment for Invoice ${id} has been verified.`,
                    role: "customer"
                });

                await FirebaseService.addNotification({
                    type: "success",
                    title: "Incoming Payment",
                    message: `Invoice ${id} (Rs. ${amount.toLocaleString()}) was paid.`,
                    role: "accounts"
                });
            } else {
                simulation.payInvoice(id);
            }
        } catch (e) {
            console.error("Payment failed:", e);
            alert("Payment synchronization failed. Check connection.");
        } finally {
            setIsRefreshing(false);
        }
    };

    const handleDownload = (id: string) => {
        // Simulation of a production PDF generation/download
        const dummyContent = `ISDN INVOICE\nID: ${id}\nGenerated: ${new Date().toLocaleString()}\nStatus: Verified`;
        const blob = new Blob([dummyContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice-${id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const handleGenerateReport = () => {
        setIsRefreshing(true);
        setTimeout(() => {
            const csvRows = [
                ["Invoice ID", "Customer", "Amount", "Status", "Date"],
                ...invoices.map(inv => [inv.id, inv.customer, inv.amount.toString(), inv.status, inv.date])
            ];
            const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `Financial-Report-${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setIsRefreshing(false);
        }, 800);
    };

    const filteredInvoices = invoices.filter(inv => {
        const matchesSearch = inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.customer.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === "All" || inv.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "Paid": return { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", icon: CheckCircle2 };
            case "Pending": return { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", icon: Clock };
            case "Overdue": return { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20", icon: AlertCircle };
            default: return { bg: "bg-zinc-500/10", text: "text-zinc-400", border: "border-zinc-500/20", icon: FileText };
        }
    };

    // Calculate Stats
    const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.amount, 0);
    const totalPaid = invoices.filter(i => i.status === "Paid").reduce((acc, inv) => acc + inv.amount, 0);
    const totalPending = invoices.filter(i => i.status === "Pending").reduce((acc, inv) => acc + inv.amount, 0);
    const totalOverdue = invoices.filter(i => i.status === "Overdue").reduce((acc, inv) => acc + inv.amount, 0);

    // Format utility
    const fmt = (n: number) => `Rs. ${(n / 1000).toFixed(1)}k`;

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">Financial Suite</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-4">
                        Invoice Management
                        {isRefreshing && <Loader2 size={24} className="animate-spin text-zinc-500" />}
                    </h1>
                </div>
                {(role === "accounts" || role === "admin") ? (
                    <button
                        onClick={handleGenerateReport}
                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-cyan-600 text-[#02040a] font-black px-6 py-4 rounded-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all group"
                    >
                        <FileText size={20} />
                        Generate Financial Report
                    </button>
                ) : (
                    <button className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-black px-6 py-4 rounded-xl shadow-xl shadow-purple-500/20 active:scale-95 transition-all group">
                        <FileText size={20} />
                        Generate Invoice
                    </button>
                )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Total Invoiced", val: fmt(totalInvoiced), icon: DollarSign, color: "text-emerald-400" },
                    { label: "Paid", val: fmt(totalPaid), icon: CheckCircle2, color: "text-cyan-400" },
                    { label: "Pending", val: fmt(totalPending), icon: Clock, color: "text-amber-400" },
                    { label: "Overdue", val: fmt(totalOverdue), icon: AlertCircle, color: "text-red-400" },
                ].map((stat) => (
                    <div key={stat.label} className="glass-card p-4 flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}>
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{stat.label}</p>
                            <p className="text-xl font-black">{stat.val}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 items-center justify-between bg-white/3 border border-white/5 p-4 rounded-2xl">
                <div className="relative flex-1 max-w-md group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-all" size={18} />
                    <input
                        type="text"
                        placeholder="Search invoices..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all text-sm font-medium"
                    />
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setFilterStatus(prev => prev === "All" ? "Pending" : prev === "Pending" ? "Paid" : "All")}
                        className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-zinc-400"
                    >
                        <Filter size={16} /> Status: {filterStatus}
                    </button>
                    <button className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-zinc-400">
                        <Calendar size={16} /> Date Range
                    </button>
                </div>
            </div>

            {/* Invoices List */}
            <div className="space-y-4">
                {filteredInvoices.length === 0 ? (
                    <div className="py-20 text-center text-zinc-500">
                        No invoices found matching your criteria.
                    </div>
                ) : (
                    filteredInvoices.map((invoice, i) => {
                        const statusConfig = getStatusStyles(invoice.status);
                        const StatusIcon = statusConfig.icon;

                        return (
                            <motion.div
                                key={invoice.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="glass-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 group hover:border-cyan-400/30 transition-all"
                            >
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 rounded-2xl bg-white/3 border border-white/5 flex items-center justify-center text-zinc-400 group-hover:bg-cyan-400 group-hover:text-black transition-all">
                                        <FileText size={24} />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="font-black text-lg tracking-tight">{invoice.id}</span>
                                        <span className="text-zinc-400 font-bold text-sm">{invoice.customer}</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Amount</span>
                                        <span className="font-black text-sm text-cyan-400">Rs. {invoice.amount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Issue Date</span>
                                        <span className="font-bold text-sm">{invoice.date}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Items</span>
                                        <span className="font-bold text-sm">{invoice.items} Units</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Status</span>
                                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest w-fit ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                                            <StatusIcon size={10} />
                                            {invoice.status}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {(role === "accounts" || role === "admin") && (invoice.status === "Pending" || invoice.status === "Overdue") && (
                                        <button
                                            onClick={() => handlePayment(invoice.id, invoice.amount)}
                                            className="flex items-center gap-2 px-4 py-3 bg-cyan-400 text-black rounded-xl font-black text-xs uppercase hover:scale-[1.05] transition-all shadow-lg shadow-cyan-500/20"
                                        >
                                            <ShieldCheck size={14} />
                                            Verify & Record
                                        </button>
                                    )}
                                    {(role === "customer" || role === "admin") && (invoice.status === "Pending" || invoice.status === "Overdue") && (
                                        <button
                                            onClick={() => handlePayment(invoice.id, invoice.amount)}
                                            className="flex items-center gap-2 px-4 py-3 bg-emerald-500 text-[#02040a] rounded-xl font-black text-xs uppercase hover:scale-[1.05] transition-all shadow-lg shadow-emerald-500/20"
                                        >
                                            <CreditCard size={14} />
                                            Pay Now
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDownload(invoice.id)}
                                        className="p-3 bg-white/5 rounded-xl hover:bg-cyan-400 hover:text-black transition-all text-zinc-400 group/btn"
                                    >
                                        <Download size={18} className="group-hover/btn:animate-bounce" />
                                    </button>
                                    <button className="p-3 bg-white/5 rounded-xl hover:bg-purple-400 hover:text-black transition-all text-zinc-400">
                                        <Send size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
