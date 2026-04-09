'use client';

import { startTransition, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';

export default function SignupPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  async function handleOAuth(provider) {
    if (submitting) return;
    try {
      const { data } = await api.post('/auth/oauth-demo', {
        provider,
        name: `${provider === 'google' ? 'Google' : 'Apple'} Guest`
      });
      login(data);
      startTransition(() => {
        router.replace('/');
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'OAuth sign-in failed.');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/signup', form);
      login(data);
      startTransition(() => {
        router.replace('/');
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signup failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="px-4 py-16 md:px-8">
      <form onSubmit={handleSubmit} className="luxury-panel mx-auto max-w-xl rounded-[32px] p-8">
        <p className="text-xs uppercase tracking-[0.4em] text-maroon">Create account</p>
        <h1 className="mt-4 font-display text-4xl tracking-[0.16em] text-maroon">Signup</h1>
        <div className="mt-8 space-y-4">
          <button type="button" onClick={() => handleOAuth('google')} className="w-full rounded-full border border-maroon/15 bg-white px-4 py-4 text-xs font-bold uppercase tracking-[0.35em] text-maroon">
            Continue with Google
          </button>
          <button type="button" onClick={() => handleOAuth('apple')} className="w-full rounded-full border border-maroon/15 bg-white px-4 py-4 text-xs font-bold uppercase tracking-[0.35em] text-maroon">
            Continue with Apple
          </button>
          <input className="w-full rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" placeholder="Full name" value={form.name} onChange={(event) => setForm((state) => ({ ...state, name: event.target.value }))} />
          <input className="w-full rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" placeholder="Email" value={form.email} onChange={(event) => setForm((state) => ({ ...state, email: event.target.value }))} />
          <input className="w-full rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" placeholder="Phone" value={form.phone} onChange={(event) => setForm((state) => ({ ...state, phone: event.target.value }))} />
          <input type="password" className="w-full rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" placeholder="Password" value={form.password} onChange={(event) => setForm((state) => ({ ...state, password: event.target.value }))} />
        </div>
        <button type="submit" disabled={submitting} className="gold-button mt-6 rounded-full px-8 py-4 text-xs font-bold uppercase tracking-[0.35em] disabled:opacity-60">
          {submitting ? 'Creating account...' : 'Signup'}
        </button>
        <p className="mt-6 text-sm text-text-dark/70">
          Already have an account? <Link href="/login" className="font-bold text-maroon">Login</Link>
        </p>
      </form>
    </div>
  );
}
