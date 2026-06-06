"use client";

import { useEffect, useState } from "react";
import { app, db, auth } from "@/lib/firebase";
import { getDoc, doc } from "firebase/firestore";

export default function ConnectionTestPage() {
    const [status, setStatus] = useState({
        app: false,
        auth: false,
        db: false,
        connection: "checking" as "checking" | "connected" | "failed"
    });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function checkConnection() {
            try {
                // Check initialization
                const appInit = !!app;
                const authInit = !!auth;
                const dbInit = !!db;

                if (!dbInit) {
                    setStatus({ app: appInit, auth: authInit, db: dbInit, connection: "failed" });
                    setError("Firestore SDK not initialized. Check API Keys.");
                    return;
                }

                // Try a ping read (even if it fails permission, it proves connection)
                try {
                    // Trying to read a non-existent doc to test connectivity
                    await getDoc(doc(db!, "force_connection_test", "ping"));
                    setStatus({ app: appInit, auth: authInit, db: dbInit, connection: "connected" });
                } catch (e: unknown) {
                    // Permission denied is GOOD - it means we reached the server
                    const code = (e as { code?: string })?.code;
                    const message = (e as Error)?.message || String(e);

                    if (code === 'permission-denied' || code === 'unavailable') {
                        // unavailability might mean offline
                        if (code === 'unavailable') {
                            setStatus({ app: appInit, auth: authInit, db: dbInit, connection: "failed" });
                            setError("Service Unavailable. Check your internet or Firestore Console creation.");
                        } else {
                            setStatus({ app: appInit, auth: authInit, db: dbInit, connection: "connected" });
                            setError("Connected! (Permission denied is expected for this test doc)");
                        }
                    } else {
                        setStatus({ app: appInit, auth: authInit, db: dbInit, connection: "failed" });
                        setError(message);
                    }
                }

            } catch (err: unknown) {
                setStatus(prev => ({ ...prev, connection: "failed" }));
                setError(err instanceof Error ? err.message : String(err));
            }
        }

        checkConnection();
    }, []);

    return (
        <div className="min-h-screen bg-black text-white p-10 font-sans">
            <h1 className="text-3xl font-bold mb-6">Firebase Connection Diagnostic</h1>

            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <span className="w-32 text-zinc-400">Firebase App:</span>
                    <StatusBadge success={status.app} />
                </div>
                <div className="flex items-center gap-4">
                    <span className="w-32 text-zinc-400">Auth SDK:</span>
                    <StatusBadge success={status.auth} />
                </div>
                <div className="flex items-center gap-4">
                    <span className="w-32 text-zinc-400">Firestore SDK:</span>
                    <StatusBadge success={status.db} />
                </div>

                <div className="mt-8 p-6 rounded-xl border border-white/10 bg-white/5">
                    <h2 className="text-xl font-bold mb-2">Connection Result</h2>
                    {status.connection === 'checking' && <span className="text-yellow-400 animate-pulse">Checking...</span>}
                    {status.connection === 'connected' && <span className="text-green-400 font-bold block bg-green-400/10 p-4 rounded-lg">✅ SUCCESS: Connected to Firestore</span>}
                    {status.connection === 'failed' && <span className="text-red-400 font-bold block bg-red-400/10 p-4 rounded-lg">❌ FAILED: Could not connect</span>}

                    {error && (
                        <p className="mt-4 text-sm font-mono text-zinc-400 border-t border-white/10 pt-4">
                            Diagnostic Log: {error}
                        </p>
                    )}
                </div>

                <div className="mt-8">
                    <h3 className="text-lg font-bold mb-2">Troubleshooting Steps</h3>
                    <ul className="list-disc pl-5 space-y-2 text-zinc-400">
                        <li>Ensure <code>.env.local</code> has correct values.</li>
                        <li>Ensure Firestore Database is <strong>Created</strong> in Firebase Console.</li>
                        <li>Ensure your internet connection is active.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

function StatusBadge({ success }: { success: boolean }) {
    if (success) {
        return <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded">INITIALIZED</span>;
    }
    return <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded">FAILED</span>;
}
