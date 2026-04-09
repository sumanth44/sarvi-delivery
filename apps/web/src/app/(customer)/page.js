'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Clock3, MapPin, Sparkles, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { SectionHeading } from '@/components/section-heading';
import { DishCard } from '@/components/dish-card';
import { formatCurrency } from '@/lib/utils';
import { OfferPopup } from '@/components/offer-popup';

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [specials, setSpecials] = useState([]);
  const [offer, setOffer] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.get('/menu?popular=true').then(({ data }) => setItems(data)).catch(() => setItems([]));
    api.get('/menu?weeklySpecial=true').then(({ data }) => setSpecials(data)).catch(() => setSpecials([]));
    api.get('/offers?active=true').then(({ data }) => setOffer(data[0] || null)).catch(() => setOffer(null));
    api.get('/settings').then(({ data }) => setSettings(data)).catch(() => setSettings(null));
  }, []);

  return (
    <div>
      <OfferPopup offer={offer} enabled={settings?.offerPopupEnabled} />
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,rgba(123,27,46,0.94),rgba(44,10,18,0.88),rgba(90,40,10,0.84))] px-4 pb-20 pt-24 text-center text-[#f6e0a5] md:px-8 md:pb-28 md:pt-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,147,58,0.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl">
            <Image
              src="/logo-main.png"
              alt="SARVI"
              width={360}
              height={360}
              priority
              className="mx-auto h-auto drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
            />
            <p className="mt-5 font-serif text-xl italic tracking-[0.08em] text-[#f0d098] md:text-2xl">
              Authentic Flavors of India, crafted for a modern delivery experience.
            </p>
            <p className="ornament mt-5 text-sm">❖</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/menu" className="gold-button rounded-full px-8 py-4 text-xs font-bold uppercase tracking-[0.35em]">
                Order now
              </Link>
              <Link href="/admin/login" className="rounded-full border border-gold/35 px-8 py-4 text-xs font-bold uppercase tracking-[0.35em] text-gold-light">
                Admin access
              </Link>
            </div>
          </motion.div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {[
              ['Estimated delivery', '30-40 mins', Clock3],
              ['Live tracking', 'Kitchen to doorstep', MapPin],
              ['Premium rewards', 'Coupons and favorites', Sparkles]
            ].map(([label, value, Icon]) => (
              <div key={label} className="rounded-[24px] border border-white/10 bg-white/8 p-5 backdrop-blur">
                <Icon className="mx-auto text-gold-light" />
                <p className="mt-4 text-xs uppercase tracking-[0.35em] text-[#f0d098]/80">{label}</p>
                <p className="mt-2 font-display text-xl tracking-[0.12em] text-gold-light">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-18 md:px-8">
        <SectionHeading
          eyebrow="Featured dishes"
          title="Chef Curated Highlights"
          description="A premium spread built from our seeded menu collection, styled around the reference SARVI presentation and upgraded for e-commerce."
        />
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => <DishCard key={item._id} item={item} />)}
        </div>
      </section>

      <section className="bg-[#f2e8d1] px-4 py-18 md:px-8">
        <SectionHeading
          eyebrow="Weekly specials"
          title={settings?.weeklySpecialTitle || 'Weekly Specials'}
          description={settings?.weeklySpecialSubtitle || 'Curated premium dishes managed live from the admin panel.'}
        />
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2 xl:grid-cols-4">
          {specials.map((item) => <DishCard key={item._id} item={item} compact />)}
        </div>
      </section>

      <section className="bg-maroon px-4 py-18 md:px-8">
        <SectionHeading
          eyebrow="Browse by category"
          title="Menu Preview"
          description="The full menu is database-driven, filterable, and prepared for admin editing with discounts, stock status, and reordering."
          light
        />
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ['Starters', 'Charred appetizers and quick bites'],
            ['Main Course', 'Slow-cooked gravies and curries'],
            ['Biryani', 'Fragrant dum biryani signatures'],
            ['Drinks', 'Cooling beverages and desserts']
          ].map(([title, text], index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="rounded-[24px] border border-gold/20 bg-white/8 p-6 text-[#f0d098]"
            >
              <div className="flex items-center justify-between">
                <p className="font-display text-2xl tracking-[0.14em] text-gold-light">{title}</p>
                <Star size={18} className="text-gold" />
              </div>
              <p className="mt-3 text-sm leading-7 text-[#f0d098]/82">{text}</p>
              <Link href="/menu" className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.35em] text-gold-light">
                Explore
                <ArrowRight size={14} />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="px-4 py-18 md:px-8">
        <div className="luxury-panel mx-auto flex max-w-6xl flex-col gap-8 rounded-[30px] p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-maroon">Party packs and premium catering</p>
            <h3 className="mt-4 font-display text-4xl tracking-[0.18em] text-maroon">Celebration Ready</h3>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-text-dark/75">
              Extend the reference party-pack energy into a real ordering flow, complete with custom quantities, tracked orders, coupon savings, and polished checkout.
            </p>
          </div>
          <div className="rounded-[24px] bg-maroon px-8 py-6 text-center text-gold-light">
            <p className="text-xs uppercase tracking-[0.35em] text-[#f0d098]">Starting from</p>
            <p className="mt-3 font-display text-5xl tracking-[0.18em]">{formatCurrency(29.99)}</p>
            <Link href="/menu" className="gold-button mt-5 inline-block rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.35em]">
              Customize order
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
