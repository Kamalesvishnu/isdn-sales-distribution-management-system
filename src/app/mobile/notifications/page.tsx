"use client";

import { Bell } from "lucide-react";

export default function MobileNotificationsPage() {
    return (
        <div className="flex flex-col items-center justify-center h-[70vh] text-center px-6">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                <Bell size={32} className="text-zinc-500" />
            </div>
            <h2 className="text-lg font-black text-white mb-2">No New Alerts</h2>
            <p className="text-sm text-zinc-500">You're all caught up! Important updates about your route will appear here.</p>
        </div>
    );
}
