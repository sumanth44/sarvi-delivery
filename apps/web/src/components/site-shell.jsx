'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bell, Menu, Shield, ShoppingBag, User, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { api } from '@/lib/api';
import { CartSheet } from '@/components/cart-sheet';

const links = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/wishlist', label: 'Wishlist' },
  { href: '/orders', label: 'Orders' }
];

export function SiteShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const toggleCart = useCartStore((state) => state.toggleCart);
  const count = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const { user, logout, token } = useAuthStore();

  useEffect(() => {
    if (!token) return;
    api.get('/notifications').then(({ data }) => setNotifications(data)).catch(() => setNotifications([]));
  }, [token]);

  const userLinks = useMemo(() => {
    if (!user) {
      return [{ href: '/login', label: 'Login' }, { href: '/signup', label: 'Signup' }];
    }
    return [{ href: '/orders', label: user.name.split(' ')[0] }];
  }, [user]);

  function handleLogout() {
    logout();
    router.replace('/');
  }

  return (
    <div className="page-shell min-h-screen">
      <header className="sticky top-0 z-40 border-b border-gold/20 bg-[rgba(123,27,46,0.96)] backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo-circle.png" alt="SARVI logo" width={54} height={54} className="rounded-full border-2 border-gold object-cover" />
            <div>
              <p className="font-display text-xl tracking-[0.28em] text-gold-light">SARVI</p>
              <p className="text-[10px] uppercase tracking-[0.42em] text-[#f0c080]">Indian Cuisine</p>
            </div>
          </Link>

          <div className="hidden flex-1 items-center justify-center gap-8 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs font-bold uppercase tracking-[0.35em] ${pathname === link.href ? 'text-gold-light' : 'text-[#f0d8a0]'}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {token ? (
              <button type="button" className="relative rounded-full border border-gold/30 p-3 text-gold-light">
                <Bell size={16} />
                {notifications.length ? <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-gold" /> : null}
              </button>
            ) : null}
            {user?.role === 'admin' ? (
              <Link href="/admin" className="rounded-full border border-gold/30 p-3 text-gold-light">
                <Shield size={16} />
              </Link>
            ) : null}
            <button type="button" onClick={() => toggleCart(true)} className="relative rounded-full border border-gold/30 p-3 text-gold-light">
              <ShoppingBag size={16} />
              {count ? <span className="absolute -right-2 -top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-maroon-dark">{count}</span> : null}
            </button>
            {userLinks.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.3em] text-gold-light">
                {link.label}
              </Link>
            ))}
            {user ? (
              <button type="button" onClick={handleLogout} className="rounded-full border border-gold/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.3em] text-gold-light">
                Logout
              </button>
            ) : null}
          </div>

          <button type="button" onClick={() => setMobileOpen((value) => !value)} className="ml-auto text-gold-light md:hidden">
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </nav>
        {mobileOpen ? (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="border-t border-white/10 bg-maroon-dark p-4 md:hidden">
            <div className="flex flex-col gap-4">
              {[...links, ...userLinks].map((link) => (
                <Link key={link.href} href={link.href} className="text-sm uppercase tracking-[0.35em] text-gold-light" onClick={() => setMobileOpen(false)}>
                  {link.label}
                </Link>
              ))}
              <button type="button" onClick={() => { toggleCart(true); setMobileOpen(false); }} className="flex items-center gap-2 text-sm uppercase tracking-[0.35em] text-gold-light">
                <ShoppingBag size={16} />
                Cart
              </button>
            </div>
          </motion.div>
        ) : null}
      </header>

      <main>{children}</main>
      <CartSheet />
      <footer className="mt-20 bg-maroon-dark px-4 py-14 text-center text-[#d4a878]">
        <Image src="/logo-circle.png" alt="SARVI logo" width={80} height={80} className="mx-auto rounded-full border-2 border-gold" />
        <p className="mt-5 font-display text-3xl tracking-[0.32em] text-gold-light">SARVI</p>
        <p className="mt-2 text-xs uppercase tracking-[0.4em] text-[#d4a04a]">Premium delivery experience</p>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7">
          Authentic Indian cuisine with elevated digital ordering, tracked delivery, and a polished admin workflow.
        </p>
      </footer>
    </div>
  );
}
