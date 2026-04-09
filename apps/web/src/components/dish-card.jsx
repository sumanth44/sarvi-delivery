'use client';

import Image from 'next/image';
import { Heart, Flame, Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export function DishCard({ item, compact = false }) {
  const addItem = useCartStore((state) => state.addItem);
  const user = useAuthStore((state) => state.user);

  async function toggleFavorite() {
    if (!user) {
      toast.error('Please log in to manage favorites.');
      return;
    }
    await api.patch(`/users/favorites/${item._id}`);
    toast.success('Favorites updated.');
  }

  return (
    <motion.article
      whileHover={{ y: -6, scale: 1.01 }}
      className="luxury-panel overflow-hidden rounded-[22px] border border-maroon/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={item.image} alt={item.name} fill className="object-cover transition duration-500 hover:scale-105" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
          <span className="rounded-full bg-maroon/90 px-3 py-1 text-[11px] uppercase tracking-[0.35em] text-gold-light">
            {item.type}
          </span>
          <button
            type="button"
            onClick={toggleFavorite}
            className="rounded-full border border-white/20 bg-white/20 p-2 text-white backdrop-blur"
          >
            <Heart size={16} />
          </button>
        </div>
        {item.discountEnabled ? (
          <div className="absolute bottom-4 left-4 rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-[0.35em] text-maroon-dark">
            {item.discountType === 'percent' ? `${item.discountValue}% Off` : `${formatCurrency(item.discountValue)} Off`}
          </div>
        ) : null}
      </div>
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl tracking-[0.12em] text-maroon">{item.name}</h3>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-text-dark/70">{item.description}</p>
          </div>
          <div className="rounded-full bg-cream px-3 py-2 text-xs font-bold uppercase tracking-[0.35em] text-maroon">
            {item.category}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.28em] text-text-dark/65">
          <span className="inline-flex items-center gap-1">
            <Flame size={14} className="text-gold" />
            {item.spiceLevel}
          </span>
          <span>{item.prepTimeMinutes} min</span>
          {item.popular ? <span className="text-maroon">Popular</span> : null}
          {item.outOfStock ? <span className="text-red-600">Out of stock</span> : null}
        </div>

        <div className={`flex ${compact ? 'flex-col items-start gap-4' : 'items-center justify-between'} gap-4`}>
          <div>
            {item.discountEnabled ? (
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl text-maroon">{formatCurrency(item.finalPrice)}</span>
                <span className="text-sm text-text-dark/40 line-through">{formatCurrency(item.price)}</span>
              </div>
            ) : (
              <span className="font-display text-2xl text-maroon">{formatCurrency(item.price)}</span>
            )}
          </div>
          <button
            type="button"
            disabled={item.outOfStock}
            onClick={() => addItem(item)}
            className="gold-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-[0.35em] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag size={16} />
            Add to cart
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function QuantityPill({ quantity, onChange }) {
  return (
    <div className="flex items-center rounded-full border border-maroon/15 bg-cream px-2 py-1">
      <button type="button" className="p-1 text-maroon" onClick={() => onChange(quantity - 1)}>
        <Minus size={14} />
      </button>
      <span className="min-w-8 text-center text-sm font-bold text-maroon">{quantity}</span>
      <button type="button" className="p-1 text-maroon" onClick={() => onChange(quantity + 1)}>
        <Plus size={14} />
      </button>
    </div>
  );
}
