'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { formatCurrency } from '@/lib/utils';
import { QuantityPill } from '@/components/dish-card';

export function CartSheet() {
  const { items, open, toggleCart, hydrate, updateQuantity, removeItem } = useCartStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const summary = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + (item.finalPrice || item.price) * item.quantity, 0);
    const delivery = subtotal >= 45 ? 0 : subtotal ? 4.99 : 0;
    const tax = subtotal ? subtotal * 0.08 : 0;
    return { subtotal, delivery, tax, total: subtotal + delivery + tax };
  }, [items]);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close cart"
            onClick={() => toggleCart(false)}
            className="fixed inset-0 z-40 bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-[#fff8ec] shadow-2xl"
          >
            <div className="flex items-center justify-between bg-maroon px-6 py-5 text-gold-light">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-gold-light/80">Your order</p>
                <h3 className="font-display text-2xl tracking-[0.18em]">Cart</h3>
              </div>
              <button type="button" onClick={() => toggleCart(false)}>
                <X />
              </button>
            </div>

            <div className="hide-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {!items.length ? (
                <div className="luxury-panel flex h-full flex-col items-center justify-center rounded-[24px] p-10 text-center">
                  <ShoppingBag className="mb-3 text-maroon" size={32} />
                  <p className="font-display text-xl tracking-[0.18em] text-maroon">Cart is empty</p>
                  <p className="mt-2 text-sm text-text-dark/65">Add a few dishes and your order summary will appear here.</p>
                </div>
              ) : null}

              {items.map((item) => (
                <div key={item._id} className="luxury-panel flex gap-3 rounded-[22px] p-3">
                  <div className="relative h-24 w-24 overflow-hidden rounded-2xl">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-display text-base tracking-[0.1em] text-maroon">{item.name}</h4>
                        <button type="button" onClick={() => removeItem(item._id)} className="text-xs uppercase tracking-[0.25em] text-red-600">
                          Remove
                        </button>
                      </div>
                      <p className="mt-1 text-sm text-text-dark/60">{formatCurrency(item.finalPrice || item.price)}</p>
                    </div>
                    <QuantityPill quantity={item.quantity} onChange={(value) => updateQuantity(item._id, value)} />
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-maroon/10 bg-white/80 px-6 py-5">
              <div className="space-y-2 text-sm text-text-dark/70">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(summary.subtotal)}</span></div>
                <div className="flex justify-between"><span>Delivery</span><span>{formatCurrency(summary.delivery)}</span></div>
                <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(summary.tax)}</span></div>
                <div className="flex justify-between border-t border-maroon/10 pt-3 font-display text-xl tracking-[0.12em] text-maroon">
                  <span>Total</span>
                  <span>{formatCurrency(summary.total)}</span>
                </div>
              </div>
              <Link
                href="/checkout"
                onClick={() => toggleCart(false)}
                className="gold-button mt-5 block rounded-full px-6 py-4 text-center text-xs font-bold uppercase tracking-[0.35em]"
              >
                Checkout
              </Link>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
