'use client';

import { useMemo, useState } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { formatCurrency } from '@/lib/utils';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clear } = useCartStore();
  const user = useAuthStore((state) => state.user);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    paymentMethod: 'cod',
    couponCode: ''
  });
  const [placing, setPlacing] = useState(false);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.get('/settings').then(({ data }) => setSettings(data)).catch(() => setSettings(null));
  }, []);

  const summary = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + (item.finalPrice || item.price) * item.quantity, 0);
    const delivery =
      !subtotal
        ? 0
        : settings?.deliveryMode === 'free'
          ? 0
          : subtotal >= 45
            ? 0
            : Number(settings?.deliveryCharge ?? 4.99);
    const tax = subtotal * 0.08;
    return { subtotal, delivery, tax, total: subtotal + delivery + tax };
  }, [items, settings]);

  async function placeOrder(event) {
    event.preventDefault();
    if (!user) {
      toast.error('Please log in before checkout.');
      router.push('/login');
      return;
    }
    if (!items.length) {
      toast.error('Your cart is empty.');
      return;
    }

    setPlacing(true);
    try {
      await api.post('/orders', {
        items: items.map((item) => ({ menuItem: item._id, quantity: item.quantity })),
        customer: {
          name: form.name,
          phone: form.phone,
          address: form.address
        },
        paymentMethod: form.paymentMethod,
        couponCode: form.couponCode || undefined
      });
      clear();
      toast.success('Order placed successfully.');
      router.push('/orders');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not place order.');
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="px-4 py-14 md:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <form onSubmit={placeOrder} className="luxury-panel rounded-[30px] p-7">
          <p className="text-xs uppercase tracking-[0.4em] text-maroon">Checkout</p>
          <h1 className="mt-4 font-display text-4xl tracking-[0.16em] text-maroon">Delivery Details</h1>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <input className="rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" placeholder="Full name" value={form.name} onChange={(event) => setForm((state) => ({ ...state, name: event.target.value }))} />
            <input className="rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" placeholder="Phone number" value={form.phone} onChange={(event) => setForm((state) => ({ ...state, phone: event.target.value }))} />
            <textarea className="min-h-40 rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none md:col-span-2" placeholder="Address" value={form.address} onChange={(event) => setForm((state) => ({ ...state, address: event.target.value }))} />
            <input className="rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" placeholder="Coupon code" value={form.couponCode} onChange={(event) => setForm((state) => ({ ...state, couponCode: event.target.value.toUpperCase() }))} />
            <select className="rounded-2xl border border-maroon/15 bg-white px-4 py-4 outline-none" value={form.paymentMethod} onChange={(event) => setForm((state) => ({ ...state, paymentMethod: event.target.value }))}>
              <option value="cod">Cash on delivery</option>
              <option value="online">Online payment simulation</option>
            </select>
          </div>
          <button type="submit" disabled={placing} className="gold-button mt-6 rounded-full px-8 py-4 text-xs font-bold uppercase tracking-[0.35em] disabled:opacity-60">
            {placing ? 'Placing order...' : 'Place order'}
          </button>
        </form>

        <aside className="rounded-[30px] bg-maroon p-7 text-gold-light">
          <p className="text-xs uppercase tracking-[0.4em] text-[#f0d098]">Order summary</p>
          <div className="mt-6 space-y-4">
            {items.map((item) => (
              <div key={item._id} className="flex items-center justify-between border-b border-white/10 pb-3 text-sm">
                <span>{item.name} x {item.quantity}</span>
                <span>{formatCurrency((item.finalPrice || item.price) * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 text-sm text-[#f0d098]">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(summary.subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{formatCurrency(summary.delivery)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(summary.tax)}</span></div>
            <div className="flex justify-between border-t border-white/10 pt-4 font-display text-2xl tracking-[0.16em] text-gold-light">
              <span>Total</span>
              <span>{formatCurrency(summary.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
