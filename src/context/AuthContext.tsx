"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    role: string | null;
    isDemo: boolean;
    loginAsDemo: (user: User, role: string) => void;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    role: null,
    isDemo: false,
    loginAsDemo: () => { },
    logout: async () => { },
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [isDemo, setIsDemo] = useState(false);
    const [claimsReady, setClaimsReady] = useState(false);

    const loginAsDemo = (demoUser: User, demoRole: string) => {
        setIsDemo(true);
        setUser(demoUser);
        setRole(demoRole);
        setClaimsReady(true);
        setLoading(false);
    };

    const logout = async () => {
        if (!isDemo && auth && typeof auth.signOut === 'function') {
            await auth.signOut();
        }
        setUser(null);
        setRole(null);
        setIsDemo(false);
        setClaimsReady(false);
    };

    useEffect(() => {
        if (isDemo) return;

        const authTimeout = setTimeout(() => {
            if (loading) {
                console.warn("Firebase Auth timeout: Config might be invalid.");
                setLoading(false);
            }
        }, 5000);

        if (!auth) {
            // Defer state update to avoid synchronous render warning
            const timer = setTimeout(() => setLoading(false), 0);
            return () => clearTimeout(timer);
        }

        const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
            clearTimeout(authTimeout);

            if (authUser && db) {
                try {
                    const userRef = doc(db, 'users', authUser.uid);
                    const userDoc = await getDoc(userRef);

                    if (userDoc.exists()) {
                        const data = userDoc.data();
                        const dbRole = data.role || 'customer';
                        setRole(dbRole);

                        // Sync claims if missing
                        const tokenResult = await authUser.getIdTokenResult();
                        if (!tokenResult.claims.role || tokenResult.claims.role !== dbRole) {
                            console.log("Auth token stale, forcing refresh...");
                            await authUser.getIdToken(true);
                        }
                    } else {
                        const defaultRole = 'customer';
                        await setDoc(userRef, {
                            email: authUser.email,
                            role: defaultRole,
                            createdAt: serverTimestamp(),
                            lastLogin: serverTimestamp()
                        }, { merge: true });
                        setRole(defaultRole);
                    }

                    // Update login timestamp silently
                    setDoc(doc(db, 'users', authUser.uid), { lastLogin: serverTimestamp() }, { merge: true }).catch(() => { });

                    setUser(authUser);
                    setClaimsReady(true);
                } catch (e) {
                    console.warn("Auth sync delay (permissions or network):", e);
                    setUser(authUser);
                    setRole('customer');
                    setClaimsReady(true);
                }
            } else {
                setUser(null);
                setRole(null);
                setClaimsReady(false);
            }
            setLoading(false);
        });

        return () => {
            unsubscribe();
            clearTimeout(authTimeout);
        };
    }, [isDemo, loading]);

    return (
        <AuthContext.Provider value={{ user, loading: loading || (!!user && !claimsReady), role, isDemo, loginAsDemo, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
