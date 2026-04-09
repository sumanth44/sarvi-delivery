'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function OfferPopup({ offer, enabled }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (enabled && offer) {
      const timer = window.setTimeout(() => setOpen(true), 500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [enabled, offer]);

  return (
    <AnimatePresence>
      {open && offer ? (
        <>
          <motion.button
            type="button"
            className="fixed inset-0 z-50 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="fixed left-1/2 top-1/2 z-[60] w-[92%] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[30px] border border-gold/30 bg-[linear-gradient(135deg,rgba(123,27,46,0.98),rgba(44,10,18,0.98))] p-8 text-[#f7e6bf] shadow-2xl"
          >
            <button type="button" onClick={() => setOpen(false)} className="absolute right-5 top-5 text-gold-light">
              <X size={18} />
            </button>
            <p className="text-xs uppercase tracking-[0.45em] text-gold-light/70">Special Offer</p>
            <h3 className="mt-4 font-display text-4xl tracking-[0.16em] text-gold-light">{offer.title}</h3>
            <p className="mt-4 text-base leading-8 text-[#f0d098]">{offer.description}</p>
            <div className="mt-6 inline-flex rounded-full bg-gold px-5 py-2 text-xs font-bold uppercase tracking-[0.35em] text-maroon-dark">
              {offer.discountLabel}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
