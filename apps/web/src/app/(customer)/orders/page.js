'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { formatCurrency, statusLabel } from '@/lib/utils';

const stages = ['pending', 'preparing', 'out-for-delivery', 'delivered'];

export default function OrdersPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    api.get('/orders/mine').then(({ data }) => setOrders(data)).catch(() => setOrders([]));
  }, [router, user]);

  return (
    <div className="px-4 py-14 md:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs uppercase tracking-[0.4em] text-maroon">Order tracking</p>
        <h1 className="mt-4 font-display text-4xl tracking-[0.16em] text-maroon">Your Orders</h1>
        <div className="mt-8 space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="luxury-panel rounded-[28px] p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-maroon">Order #{String(order._id).slice(-6)}</p>
                  <p className="mt-2 font-display text-2xl tracking-[0.12em] text-maroon">{formatCurrency(order.total)}</p>
                  <p className="mt-2 text-sm text-text-dark/70">Estimated delivery: {order.estimatedDeliveryMinutes} mins</p>
                </div>
                <div className="rounded-full bg-maroon px-4 py-2 text-xs uppercase tracking-[0.35em] text-gold-light">
                  {statusLabel(order.orderStatus)}
                </div>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-4">
                {stages.map((stage, index) => {
                  const active = stages.indexOf(order.orderStatus) >= index;
                  return (
                    <div key={stage} className={`rounded-2xl border px-4 py-4 text-center text-xs uppercase tracking-[0.3em] ${active ? 'border-gold bg-maroon text-gold-light' : 'border-maroon/10 bg-white text-text-dark/45'}`}>
                      {statusLabel(stage)}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
