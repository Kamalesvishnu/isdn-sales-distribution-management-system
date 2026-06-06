"use client";

import { Product } from "./simulation";

export interface CartItem {
    id: string;
    name: string;
    price: number;
    qty: number;
}

const CART_KEY = "ISDN_CART";
const PENDING_ACTION_KEY = "ISDN_PENDING_CART_ACTION";

export const CartService = {
    getCart: (): CartItem[] => {
        if (typeof window === "undefined") return [];
        const stored = localStorage.getItem(CART_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    setCart: (cart: CartItem[]) => {
        if (typeof window === "undefined") return;
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        // Dispatch custom event for state syncing if needed
        window.dispatchEvent(new Event("cartUpdated"));
    },

    addToCart: (product: Product | CartItem) => {
        const cart = CartService.getCart();
        const existing = cart.find(item => item.id === product.id);

        let newCart;
        if (existing) {
            newCart = cart.map(item =>
                item.id === product.id ? { ...item, qty: item.qty + 1 } : item
            );
        } else {
            newCart = [...cart, {
                id: product.id,
                name: product.name,
                price: product.price,
                qty: 1
            }];
        }
        CartService.setCart(newCart);
    },

    updateQty: (id: string, delta: number) => {
        const cart = CartService.getCart();
        const newCart = cart.map(item => {
            if (item.id === id) {
                return { ...item, qty: Math.max(1, item.qty + delta) };
            }
            return item;
        });
        CartService.setCart(newCart);
    },

    removeFromCart: (id: string) => {
        const cart = CartService.getCart();
        const newCart = cart.filter(item => item.id !== id);
        CartService.setCart(newCart);
    },

    clearCart: () => {
        if (typeof window === "undefined") return;
        localStorage.removeItem(CART_KEY);
        window.dispatchEvent(new Event("cartUpdated"));
    },

    savePendingAction: (product: Product) => {
        if (typeof window === "undefined") return;
        localStorage.setItem(PENDING_ACTION_KEY, JSON.stringify(product));
    },

    getPendingAction: (): Product | null => {
        if (typeof window === "undefined") return null;
        const stored = localStorage.getItem(PENDING_ACTION_KEY);
        return stored ? JSON.parse(stored) : null;
    },

    clearPendingAction: () => {
        if (typeof window === "undefined") return;
        localStorage.removeItem(PENDING_ACTION_KEY);
    }
};
