'use client';

import { create } from 'zustand';
import { api, setApiToken } from '@/lib/api';

export const useAuthStore = create((set, get) => ({
  token: null,
  user: null,
  ready: false,
  hydrate: async () => {
    if (get().ready) return;
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('sarvi-token') : null;
    if (!token) return set({ ready: true });
    setApiToken(token);
    try {
      const { data } = await api.get('/auth/me');
      set({ token, user: data, ready: true });
    } catch {
      window.localStorage.removeItem('sarvi-token');
      setApiToken(null);
      set({ token: null, user: null, ready: true });
    }
  },
  login: ({ token, user }) => {
    window.localStorage.setItem('sarvi-token', token);
    setApiToken(token);
    set({ token, user });
  },
  logout: () => {
    window.localStorage.removeItem('sarvi-token');
    setApiToken(null);
    set({ token: null, user: null });
  }
}));
