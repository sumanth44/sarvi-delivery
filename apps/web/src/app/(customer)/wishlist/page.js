'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { DishCard } from '@/components/dish-card';

export default function WishlistPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    api.get('/auth/me').then(({ data }) => setFavorites(data.favorites || [])).catch(() => setFavorites([]));
  }, [router, user]);

  return (
    <div className="px-4 py-14 md:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs uppercase tracking-[0.4em] text-maroon">Saved dishes</p>
        <h1 className="mt-4 font-display text-4xl tracking-[0.16em] text-maroon">Wishlist</h1>
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {favorites.map((item) => <DishCard key={item._id} item={item} />)}
        </div>
      </div>
    </div>
  );
}
