"use client";

import { motion } from "framer-motion";
import {
    Settings as SettingsIcon,
    User,
    Bell,
    Shield,
    Palette,
    Database,
    Globe,
    Lock,
    Mail,
    Smartphone,
    Save,
    RefreshCw,
    Loader2
} from "lucide-react";
import { useState } from "react";
import { FirebaseService } from "@/lib/firebaseService";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
    const { role } = useAuth();
    const [activeTab, setActiveTab] = useState("profile");
    const [isSaving, setIsSaving] = useState(false);

    const tabs = [
        { id: "profile", label: "Profile", icon: User },
        { id: "notifications", label: "Notifications", icon: Bell },
        { id: "security", label: "Security", icon: Shield },
        { id: "appearance", label: "Appearance", icon: Palette },
        { id: "system", label: "System", icon: Database },
    ];

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-cyan-400/80">Configuration</h2>
                    <h1 className="text-4xl font-extrabold tracking-tight">System Settings</h1>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => alert("Settings rolled back to system defaults.")}
                        className="flex items-center gap-2 bg-white/5 border border-white/10 text-zinc-400 font-bold px-5 py-3 rounded-xl hover:bg-white/10 transition-all"
                    >
                        <RefreshCw size={18} />
                        Reset
                    </button>
                    <button
                        disabled={isSaving}
                        onClick={async () => {
                            setIsSaving(true);
                            try {
                                await FirebaseService.logAction("SETTINGS_UPDATE", { tab: activeTab });
                                alert("System preferences synchronized across all modules.");
                            } finally {
                                setIsSaving(false);
                            }
                        }}
                        className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-cyan-500 text-black font-black px-6 py-3 rounded-xl shadow-xl shadow-cyan-500/20 active:scale-95 transition-all disabled:opacity-50"
                    >
                        {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                        {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar Tabs */}
                <div className="lg:col-span-1">
                    <div className="glass-card p-4 space-y-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${activeTab === tab.id
                                    ? "bg-cyan-400 text-black shadow-lg shadow-cyan-500/20"
                                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                <tab.icon size={18} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-3">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8 space-y-8"
                    >
                        {activeTab === "profile" && (
                            <>
                                <div>
                                    <h3 className="text-xl font-black mb-2">Profile Information</h3>
                                    <p className="text-sm text-zinc-500 font-medium">Update your account details and preferences.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Full Name</label>
                                        <input
                                            type="text"
                                            defaultValue="System Administrator"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all font-medium"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="email"
                                                defaultValue="admin@isdn.com"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Phone Number</label>
                                        <div className="relative">
                                            <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="tel"
                                                defaultValue="+94 77 123 4567"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Role</label>
                                        <input
                                            type="text"
                                            defaultValue="System Administrator"
                                            disabled
                                            className="w-full bg-white/2 border border-white/5 rounded-xl py-3 px-4 outline-none font-medium text-zinc-600 cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === "notifications" && (
                            <>
                                <div>
                                    <h3 className="text-xl font-black mb-2">Notification Preferences</h3>
                                    <p className="text-sm text-zinc-500 font-medium">Manage how you receive updates and alerts.</p>
                                </div>

                                <div className="space-y-4">
                                    {[
                                        { label: "Order Updates", desc: "Get notified when orders are placed or updated" },
                                        { label: "Inventory Alerts", desc: "Receive alerts for low stock and critical items" },
                                        { label: "Delivery Notifications", desc: "Track delivery status and driver updates" },
                                        { label: "Payment Confirmations", desc: "Notifications for successful payments and invoices" },
                                        { label: "System Announcements", desc: "Important updates about the ISDN system" },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center justify-between p-4 bg-white/3 border border-white/5 rounded-xl">
                                            <div>
                                                <p className="font-bold text-sm">{item.label}</p>
                                                <p className="text-xs text-zinc-500 font-medium mt-0.5">{item.desc}</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" defaultChecked className="sr-only peer" />
                                                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-400/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {activeTab === "security" && (
                            <>
                                <div>
                                    <h3 className="text-xl font-black mb-2">Security Settings</h3>
                                    <p className="text-sm text-zinc-500 font-medium">Manage your password and authentication methods.</p>
                                </div>

                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Current Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="password"
                                                placeholder="Enter current password"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">New Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="password"
                                                placeholder="Enter new password"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Confirm New Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="password"
                                                placeholder="Confirm new password"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-400/5 transition-all font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                                        <p className="text-xs font-bold text-amber-400">
                                            <Shield size={14} className="inline mr-2" />
                                            Password must be at least 8 characters with uppercase, lowercase, and numbers.
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === "appearance" && (
                            <>
                                <div>
                                    <h3 className="text-xl font-black mb-2">Appearance Settings</h3>
                                    <p className="text-sm text-zinc-500 font-medium">Customize the look and feel of your dashboard.</p>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-3 block">Theme</label>
                                        <div className="grid grid-cols-3 gap-4">
                                            {["Dark", "Light", "Auto"].map((theme) => (
                                                <button
                                                    key={theme}
                                                    className={`p-4 rounded-xl border-2 transition-all ${theme === "Dark"
                                                        ? "border-cyan-400 bg-cyan-400/10"
                                                        : "border-white/10 bg-white/3 hover:border-white/20"
                                                        }`}
                                                >
                                                    <p className="font-black text-sm">{theme}</p>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-3 block">Accent Color</label>
                                        <div className="flex items-center gap-3">
                                            {["#8DE4FF", "#C28DFF", "#FF8D8D", "#8DFFB4", "#FFD88D"].map((color) => (
                                                <button
                                                    key={color}
                                                    className="w-12 h-12 rounded-xl border-2 border-white/20 hover:scale-110 transition-transform"
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === "system" && (
                            <>
                                <div>
                                    <h3 className="text-xl font-black mb-2">System Configuration</h3>
                                    <p className="text-sm text-zinc-500 font-medium">Advanced settings for system administrators.</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-4 bg-white/3 border border-white/5 rounded-xl flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Database size={20} className="text-cyan-400" />
                                            <div>
                                                <p className="font-bold text-sm">Database Status</p>
                                                <p className="text-xs text-zinc-500 font-medium">Firebase Firestore Connected</p>
                                            </div>
                                        </div>
                                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-black uppercase">Active</span>
                                    </div>

                                    <div className="p-4 bg-white/3 border border-white/5 rounded-xl flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Globe size={20} className="text-purple-400" />
                                            <div>
                                                <p className="font-bold text-sm">API Endpoint</p>
                                                <p className="text-xs text-zinc-500 font-medium">https://api.isdn.lk/v1</p>
                                            </div>
                                        </div>
                                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-black uppercase">Online</span>
                                    </div>

                                    <div className="p-4 bg-white/3 border border-white/5 rounded-xl flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Shield size={20} className="text-amber-400" />
                                            <div>
                                                <p className="font-bold text-sm">Demo Mode</p>
                                                <p className="text-xs text-zinc-500 font-medium">Multi-role authentication enabled</p>
                                            </div>
                                        </div>
                                        <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-black uppercase">Enabled</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
