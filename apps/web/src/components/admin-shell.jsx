'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, CookingPot, ReceiptText, Settings, TicketPercent, Users } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin?tab=menu', label: 'Menu', icon: CookingPot },
  { href: '/admin?tab=orders', label: 'Orders', icon: ReceiptText },
  { href: '/admin?tab=users', label: 'Users', icon: Users },
  { href: '/admin?tab=offers', label: 'Offers', icon: TicketPercent },
  { href: '/admin?tab=settings', label: 'Settings', icon: Settings }
];

export function AdminShell({ children }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  function handleLogout() {
    logout();
    router.replace('/admin/login');
  }

  return (
    <div className="min-h-screen bg-[#2c0a12] text-[#f7e6bf]">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px,1fr]">
        <aside className="rounded-[28px] border border-gold/20 bg-[rgba(255,255,255,0.06)] p-6 backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.42em] text-gold-light/70">Admin panel</p>
          <h1 className="mt-3 font-display text-4xl tracking-[0.24em] text-gold-light">SARVI</h1>
          <p className="mt-2 text-sm text-[#f7e6bf]/70">{user?.email || 'Protected control center'}</p>
          <div className="mt-8 space-y-2">
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className="flex items-center gap-3 rounded-full border border-gold/15 px-4 py-3 text-sm uppercase tracking-[0.25em] text-gold-light transition hover:bg-white/8">
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </div>
          <button type="button" onClick={handleLogout} className="mt-8 w-full rounded-full border border-gold/20 px-4 py-3 text-sm uppercase tracking-[0.25em] text-gold-light">
            Logout
          </button>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}
