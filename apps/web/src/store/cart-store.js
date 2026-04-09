'use client';

import { create } from 'zustand';

const storageKey = 'sarvi-cart';

function readCart() {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(window.localStorage.getItem(storageKey) || '[]');
  } catch {
    return [];
  }
}

function writeCart(items) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  }
}

export const useCartStore = create((set, get) => ({
  items: [],
  open: false,
  hydrate: () => set({ items: readCart() }),
  toggleCart: (open) => set((state) => ({ open: open ?? !state.open })),
  addItem: (item) => {
    const items = [...get().items];
    const existing = items.find((entry) => entry._id === item._id);
    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({ ...item, quantity: 1 });
    }
    writeCart(items);
    set({ items, open: true });
  },
  updateQuantity: (_id, quantity) => {
    const items = get()
      .items
      .map((item) => (item._id === _id ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0);
    writeCart(items);
    set({ items });
  },
  removeItem: (_id) => {
    const items = get().items.filter((item) => item._id !== _id);
    writeCart(items);
    set({ items });
  },
  clear: () => {
    writeCart([]);
    set({ items: [] });
  }
}));
