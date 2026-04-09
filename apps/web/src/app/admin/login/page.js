'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';

export default function AdminLoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [form, setForm] = useState({ email: 'admin@sarvi.com', password: 'Admin@123' });

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const { data } = await api.post('/auth/login', form);
      if (data.user.role !== 'admin') throw new Error('Admin access required.');
      login(data);
      toast.success('Admin login successful.');
      router.push('/admin');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Login failed.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#2c0a12] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-lg rounded-[32px] border border-gold/20 bg-white/8 p-8 text-[#f7e6bf] backdrop-blur-xl">
        <p className="text-xs uppercase tracking-[0.4em] text-gold-light/70">Protected access</p>
        <h1 className="mt-4 font-display text-4xl tracking-[0.18em] text-gold-light">Admin Login</h1>
        <div className="mt-8 space-y-4">
          <input className="w-full rounded-2xl border border-gold/15 bg-white/10 px-4 py-4 outline-none" value={form.email} onChange={(event) => setForm((state) => ({ ...state, email: event.target.value }))} />
          <input type="password" className="w-full rounded-2xl border border-gold/15 bg-white/10 px-4 py-4 outline-none" value={form.password} onChange={(event) => setForm((state) => ({ ...state, password: event.target.value }))} />
        </div>
        <button type="submit" className="gold-button mt-6 rounded-full px-8 py-4 text-xs font-bold uppercase tracking-[0.35em]">
          Enter dashboard
        </button>
      </form>
    </div>
  );
}
