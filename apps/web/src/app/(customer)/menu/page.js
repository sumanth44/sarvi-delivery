'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '@/lib/api';
import { DishCard } from '@/components/dish-card';
import { SectionHeading } from '@/components/section-heading';

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    category: 'all',
    type: 'all',
    price: 'all',
    search: ''
  });

  useEffect(() => {
    api.get('/menu').then(({ data }) => setItems(data)).catch(() => setItems([]));
    api.get('/menu/categories').then(({ data }) => setCategories(data)).catch(() => setCategories([]));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const categoryMatch = filters.category === 'all' || item.category === filters.category;
      const typeMatch = filters.type === 'all' || item.type === filters.type;
      const searchMatch = !filters.search || item.name.toLowerCase().includes(filters.search.toLowerCase());
      const priceMatch =
        filters.price === 'all' ||
        (filters.price === 'under15' && item.finalPrice < 15) ||
        (filters.price === '15to20' && item.finalPrice >= 15 && item.finalPrice <= 20) ||
        (filters.price === 'above20' && item.finalPrice > 20);
      return categoryMatch && typeMatch && searchMatch && priceMatch;
    });
  }, [filters, items]);

  return (
    <div className="px-4 py-14 md:px-8">
      <SectionHeading
        eyebrow="Dynamic menu"
        title="Explore The Full Collection"
        description="Search, filter, and order from a MongoDB-backed menu with categories, discount pricing, and premium dish presentation."
      />

      <div className="mx-auto mb-8 grid max-w-7xl gap-4 rounded-[26px] bg-maroon p-5 text-gold-light lg:grid-cols-[2fr,1fr,1fr,1fr]">
        <label className="flex items-center gap-3 rounded-full bg-white/10 px-4 py-3">
          <Search size={16} />
          <input
            value={filters.search}
            onChange={(event) => setFilters((state) => ({ ...state, search: event.target.value }))}
            placeholder="Search dishes"
            className="w-full bg-transparent text-sm outline-none placeholder:text-gold-light/60"
          />
        </label>
        <select className="rounded-full bg-white/10 px-4 py-3 text-sm outline-none" value={filters.category} onChange={(event) => setFilters((state) => ({ ...state, category: event.target.value }))}>
          <option value="all">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
        <select className="rounded-full bg-white/10 px-4 py-3 text-sm outline-none" value={filters.type} onChange={(event) => setFilters((state) => ({ ...state, type: event.target.value }))}>
          <option value="all">Veg & Non-Veg</option>
          <option value="veg">Veg</option>
          <option value="non-veg">Non-Veg</option>
        </select>
        <select className="rounded-full bg-white/10 px-4 py-3 text-sm outline-none" value={filters.price} onChange={(event) => setFilters((state) => ({ ...state, price: event.target.value }))}>
          <option value="all">All prices</option>
          <option value="under15">Under $15</option>
          <option value="15to20">$15 - $20</option>
          <option value="above20">Above $20</option>
        </select>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => <DishCard key={item._id} item={item} />)}
      </div>
    </div>
  );
}
