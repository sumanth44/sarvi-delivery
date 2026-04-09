'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { AdminShell } from '@/components/admin-shell';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { formatCurrency, statusLabel } from '@/lib/utils';

const tabs = ['overview', 'orders', 'users', 'menu', 'offers', 'settings', 'payments'];

const blankItem = {
  name: '',
  description: '',
  price: 0,
  category: 'starters',
  type: 'veg',
  image: '',
  popular: false,
  weeklySpecial: false,
  outOfStock: false,
  discountEnabled: false,
  discountType: 'percent',
  discountValue: 10,
  prepTimeMinutes: 25,
  spiceLevel: 'medium'
};

const blankOffer = {
  title: '',
  description: '',
  discountLabel: '',
  active: true,
  priority: 0
};

export default function AdminDashboardV2() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = tabs.includes(params.get('tab')) ? params.get('tab') : 'overview';
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [menu, setMenu] = useState([]);
  const [payments, setPayments] = useState([]);
  const [offers, setOffers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [editingItem, setEditingItem] = useState(blankItem);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [offerForm, setOfferForm] = useState(blankOffer);
  const [offerId, setOfferId] = useState(null);

  useEffect(() => {
    if (!user) {
      router.push('/admin/login');
      return;
    }
    if (user.role !== 'admin') {
      router.push('/');
      return;
    }

    Promise.all([
      api.get('/admin/stats'),
      api.get('/orders'),
      api.get('/users'),
      api.get('/menu'),
      api.get('/orders/payments/all'),
      api.get('/offers'),
      api.get('/settings')
    ])
      .then(([statsRes, ordersRes, usersRes, menuRes, paymentsRes, offersRes, settingsRes]) => {
        setStats(statsRes.data);
        setOrders(ordersRes.data);
        setUsers(usersRes.data);
        setMenu(menuRes.data);
        setPayments(paymentsRes.data);
        setOffers(offersRes.data);
        setSettings(settingsRes.data);
      })
      .catch(() => toast.error('Could not load admin dashboard data.'));
  }, [router, user]);

  const revenue = useMemo(() => stats?.revenue || 0, [stats]);

  async function refreshMenu() {
    const { data } = await api.get('/menu');
    setMenu(data);
  }

  async function saveMenuItem(event) {
    event.preventDefault();
    try {
      const formData = new FormData();
      Object.entries(editingItem).forEach(([key, value]) => formData.append(key, value));
      if (imageFile) formData.append('imageFile', imageFile);

      if (editingId) {
        await api.put(`/menu/${editingId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/menu', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }

      await refreshMenu();
      setEditingItem(blankItem);
      setEditingId(null);
      setImageFile(null);
      toast.success('Menu saved successfully.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Menu save failed.');
    }
  }

  async function saveOffer(event) {
    event.preventDefault();
    try {
      if (offerId) {
        await api.put(`/offers/${offerId}`, offerForm);
      } else {
        await api.post('/offers', offerForm);
      }
      const { data } = await api.get('/offers');
      setOffers(data);
      setOfferForm(blankOffer);
      setOfferId(null);
      toast.success('Offer saved.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Offer save failed.');
    }
  }

  async function saveSettings(event) {
    event.preventDefault();
    try {
      const { data } = await api.put('/settings', settings);
      setSettings(data);
      toast.success('Settings updated.');
    } catch {
      toast.error('Could not update settings.');
    }
  }

  async function updateOrderStatus(id, orderStatus) {
    try {
      await api.patch(`/orders/${id}/status`, { orderStatus });
      const { data } = await api.get('/orders');
      setOrders(data);
      toast.success('Order updated.');
    } catch {
      toast.error('Could not update order.');
    }
  }

  async function removeUser(id) {
    try {
      await api.delete(`/users/${id}`);
      setUsers((current) => current.filter((entry) => entry._id !== id));
      toast.success('User removed.');
    } catch {
      toast.error('Could not remove user.');
    }
  }

  async function deleteMenuItem(id) {
    try {
      await api.delete(`/menu/${id}`);
      setMenu((current) => current.filter((entry) => entry._id !== id));
      toast.success('Item deleted.');
    } catch {
      toast.error('Could not delete item.');
    }
  }

  async function deleteOffer(id) {
    try {
      await api.delete(`/offers/${id}`);
      setOffers((current) => current.filter((entry) => entry._id !== id));
      toast.success('Offer deleted.');
    } catch {
      toast.error('Could not delete offer.');
    }
  }

  function startEditing(item) {
    setEditingId(item._id);
    setEditingItem({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      type: item.type,
      image: item.image,
      popular: item.popular,
      weeklySpecial: item.weeklySpecial,
      outOfStock: item.outOfStock,
      discountEnabled: item.discountEnabled,
      discountType: item.discountType || 'percent',
      discountValue: item.discountValue || 0,
      prepTimeMinutes: item.prepTimeMinutes,
      spiceLevel: item.spiceLevel
    });
  }

  function startOfferEdit(item) {
    setOfferId(item._id);
    setOfferForm({
      title: item.title,
      description: item.description,
      discountLabel: item.discountLabel,
      active: item.active,
      priority: item.priority || 0
    });
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-3">
          {tabs.map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => router.push(entry === 'overview' ? '/admin' : `/admin?tab=${entry}`)}
              className={`rounded-full px-5 py-3 text-xs font-bold uppercase tracking-[0.3em] ${tab === entry ? 'bg-gold text-maroon-dark' : 'border border-gold/20 text-gold-light'}`}
            >
              {entry}
            </button>
          ))}
        </div>

        {tab === 'overview' ? (
          <div className="grid gap-6 lg:grid-cols-4">
            {[
              ['Total orders', stats?.totalOrders || 0],
              ['Revenue', formatCurrency(revenue)],
              ['Total users', stats?.totalUsers || 0],
              ['Recent orders', stats?.recentOrders?.length || 0]
            ].map(([label, value]) => (
              <div key={label} className="rounded-[28px] border border-gold/20 bg-white/7 p-6">
                <p className="text-xs uppercase tracking-[0.35em] text-gold-light/70">{label}</p>
                <p className="mt-5 font-display text-4xl tracking-[0.18em] text-gold-light">{value}</p>
              </div>
            ))}
          </div>
        ) : null}

        {tab === 'orders' ? (
          <div className="space-y-4 rounded-[28px] border border-gold/20 bg-white/7 p-6">
            {orders.map((order) => (
              <div key={order._id} className="rounded-[24px] border border-white/10 bg-black/10 p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-display text-xl tracking-[0.12em] text-gold-light">{order.customer?.name}</p>
                    <p className="mt-2 text-sm text-[#f7e6bf]/70">{order.customer?.address}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-gold/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-gold-light">{formatCurrency(order.total)}</span>
                    <select className="rounded-full bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.25em] text-gold-light outline-none" value={order.orderStatus} onChange={(event) => updateOrderStatus(order._id, event.target.value)}>
                      <option value="pending">Pending</option>
                      <option value="preparing">Preparing</option>
                      <option value="out-for-delivery">Out for delivery</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === 'users' ? (
          <div className="space-y-4 rounded-[28px] border border-gold/20 bg-white/7 p-6">
            {users.map((entry) => (
              <div key={entry._id} className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-black/10 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="font-display text-xl tracking-[0.1em] text-gold-light">{entry.name}</p>
                  <p className="mt-2 text-sm text-[#f7e6bf]/70">{entry.email}</p>
                </div>
                <button type="button" onClick={() => removeUser(entry._id)} className="rounded-full border border-red-400/30 px-4 py-2 text-xs uppercase tracking-[0.3em] text-red-200">
                  Delete user
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {tab === 'menu' ? (
          <div className="grid gap-6 xl:grid-cols-[1.05fr,0.95fr]">
            <form onSubmit={saveMenuItem} className="rounded-[28px] border border-gold/20 bg-white/7 p-6">
              <p className="text-xs uppercase tracking-[0.35em] text-gold-light/70">Menu management</p>
              <h2 className="mt-3 font-display text-3xl tracking-[0.16em] text-gold-light">{editingId ? 'Edit item' : 'Add item'}</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <input className="rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Name" value={editingItem.name} onChange={(event) => setEditingItem((state) => ({ ...state, name: event.target.value }))} />
                <input className="rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Image URL fallback" value={editingItem.image} onChange={(event) => setEditingItem((state) => ({ ...state, image: event.target.value }))} />
                <label className="rounded-2xl border border-dashed border-gold/30 bg-white/5 px-4 py-4 text-sm text-[#f7e6bf]/70 md:col-span-2">
                  Upload image from device
                  <input type="file" accept="image/*" className="mt-3 block w-full" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
                </label>
                <textarea className="min-h-36 rounded-2xl bg-white/10 px-4 py-4 outline-none md:col-span-2" placeholder="Description" value={editingItem.description} onChange={(event) => setEditingItem((state) => ({ ...state, description: event.target.value }))} />
                <input type="number" className="rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Price" value={editingItem.price} onChange={(event) => setEditingItem((state) => ({ ...state, price: Number(event.target.value) }))} />
                <input className="rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Category" value={editingItem.category} onChange={(event) => setEditingItem((state) => ({ ...state, category: event.target.value }))} />
                <select className="rounded-2xl bg-white/10 px-4 py-4 outline-none" value={editingItem.type} onChange={(event) => setEditingItem((state) => ({ ...state, type: event.target.value }))}>
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-veg</option>
                </select>
                <select className="rounded-2xl bg-white/10 px-4 py-4 outline-none" value={editingItem.discountType} onChange={(event) => setEditingItem((state) => ({ ...state, discountType: event.target.value }))}>
                  <option value="percent">Discount %</option>
                  <option value="flat">Discount price</option>
                </select>
                <input type="number" className="rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Discount value" value={editingItem.discountValue} onChange={(event) => setEditingItem((state) => ({ ...state, discountValue: Number(event.target.value) }))} />
                <input type="number" className="rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Prep time" value={editingItem.prepTimeMinutes} onChange={(event) => setEditingItem((state) => ({ ...state, prepTimeMinutes: Number(event.target.value) }))} />
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                {[
                  ['Popular', 'popular'],
                  ['Weekly special', 'weeklySpecial'],
                  ['Out of stock', 'outOfStock'],
                  ['Enable discount', 'discountEnabled']
                ].map(([label, key]) => (
                  <label key={key} className="flex items-center gap-2">
                    <input type="checkbox" checked={editingItem[key]} onChange={(event) => setEditingItem((state) => ({ ...state, [key]: event.target.checked }))} />
                    {label}
                  </label>
                ))}
              </div>
              <div className="mt-6 rounded-[24px] border border-white/10 bg-black/10 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-gold-light/60">Live preview</p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="relative h-24 w-24 overflow-hidden rounded-2xl bg-white/10">
                    {editingItem.image ? <Image src={editingItem.image} alt={editingItem.name || 'Preview'} fill className="object-cover" /> : null}
                  </div>
                  <div>
                    <p className="font-display text-xl tracking-[0.12em] text-gold-light">{editingItem.name || 'Dish name'}</p>
                    <p className="mt-2 text-sm text-[#f7e6bf]/70">{editingItem.description || 'Dish description preview'}</p>
                  </div>
                </div>
              </div>
              <button type="submit" className="gold-button mt-6 rounded-full px-8 py-4 text-xs font-bold uppercase tracking-[0.35em]">
                {editingId ? 'Update item' : 'Add item'}
              </button>
            </form>

            <div className="space-y-4 rounded-[28px] border border-gold/20 bg-white/7 p-6">
              {menu.map((item) => (
                <div key={item._id} className="rounded-[24px] border border-white/10 bg-black/10 p-5">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="font-display text-xl tracking-[0.1em] text-gold-light">{item.name}</p>
                      <p className="mt-2 text-sm text-[#f7e6bf]/70">{formatCurrency(item.finalPrice || item.price)} · {item.category}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.24em] text-gold-light/70">
                        {item.popular ? <span>Popular</span> : null}
                        {item.weeklySpecial ? <span>Weekly special</span> : null}
                        {item.outOfStock ? <span>Out of stock</span> : null}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => startEditing(item)} className="rounded-full border border-gold/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-gold-light">
                        Edit
                      </button>
                      <button type="button" onClick={() => deleteMenuItem(item._id)} className="rounded-full border border-red-400/30 px-4 py-2 text-xs uppercase tracking-[0.3em] text-red-200">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'offers' ? (
          <div className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
            <form onSubmit={saveOffer} className="rounded-[28px] border border-gold/20 bg-white/7 p-6">
              <p className="text-xs uppercase tracking-[0.35em] text-gold-light/70">Homepage offers</p>
              <h2 className="mt-3 font-display text-3xl tracking-[0.16em] text-gold-light">{offerId ? 'Edit offer' : 'Create offer'}</h2>
              <div className="mt-6 space-y-4">
                <input className="w-full rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Title" value={offerForm.title} onChange={(event) => setOfferForm((state) => ({ ...state, title: event.target.value }))} />
                <textarea className="min-h-36 w-full rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Description" value={offerForm.description} onChange={(event) => setOfferForm((state) => ({ ...state, description: event.target.value }))} />
                <input className="w-full rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Discount label" value={offerForm.discountLabel} onChange={(event) => setOfferForm((state) => ({ ...state, discountLabel: event.target.value }))} />
                <input type="number" className="w-full rounded-2xl bg-white/10 px-4 py-4 outline-none" placeholder="Priority" value={offerForm.priority} onChange={(event) => setOfferForm((state) => ({ ...state, priority: Number(event.target.value) }))} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={offerForm.active} onChange={(event) => setOfferForm((state) => ({ ...state, active: event.target.checked }))} />
                  Active
                </label>
              </div>
              <button type="submit" className="gold-button mt-6 rounded-full px-8 py-4 text-xs font-bold uppercase tracking-[0.35em]">
                {offerId ? 'Update offer' : 'Create offer'}
              </button>
            </form>

            <div className="space-y-4 rounded-[28px] border border-gold/20 bg-white/7 p-6">
              {offers.map((item) => (
                <div key={item._id} className="rounded-[24px] border border-white/10 bg-black/10 p-5">
                  <p className="font-display text-2xl tracking-[0.12em] text-gold-light">{item.title}</p>
                  <p className="mt-3 text-sm text-[#f7e6bf]/75">{item.description}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-gold px-4 py-2 text-xs uppercase tracking-[0.3em] text-maroon-dark">{item.discountLabel}</span>
                    <span className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.3em]">{item.active ? 'Active' : 'Paused'}</span>
                    <button type="button" onClick={() => startOfferEdit(item)} className="rounded-full border border-gold/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-gold-light">Edit</button>
                    <button type="button" onClick={() => deleteOffer(item._id)} className="rounded-full border border-red-400/30 px-4 py-2 text-xs uppercase tracking-[0.3em] text-red-200">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'settings' && settings ? (
          <form onSubmit={saveSettings} className="rounded-[28px] border border-gold/20 bg-white/7 p-6">
            <p className="text-xs uppercase tracking-[0.35em] text-gold-light/70">Store settings</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <select className="rounded-2xl bg-white/10 px-4 py-4 outline-none" value={settings.deliveryMode} onChange={(event) => setSettings((state) => ({ ...state, deliveryMode: event.target.value }))}>
                <option value="free">Free delivery</option>
                <option value="paid">Paid delivery</option>
              </select>
              <input type="number" className="rounded-2xl bg-white/10 px-4 py-4 outline-none" value={settings.deliveryCharge} onChange={(event) => setSettings((state) => ({ ...state, deliveryCharge: Number(event.target.value) }))} />
              <input className="rounded-2xl bg-white/10 px-4 py-4 outline-none md:col-span-2" value={settings.weeklySpecialTitle} onChange={(event) => setSettings((state) => ({ ...state, weeklySpecialTitle: event.target.value }))} />
              <textarea className="min-h-32 rounded-2xl bg-white/10 px-4 py-4 outline-none md:col-span-2" value={settings.weeklySpecialSubtitle} onChange={(event) => setSettings((state) => ({ ...state, weeklySpecialSubtitle: event.target.value }))} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={settings.offerPopupEnabled} onChange={(event) => setSettings((state) => ({ ...state, offerPopupEnabled: event.target.checked }))} />
                Enable homepage offer popup
              </label>
            </div>
            <button type="submit" className="gold-button mt-6 rounded-full px-8 py-4 text-xs font-bold uppercase tracking-[0.35em]">
              Save settings
            </button>
          </form>
        ) : null}

        {tab === 'payments' ? (
          <div className="space-y-4 rounded-[28px] border border-gold/20 bg-white/7 p-6">
            {payments.map((payment) => (
              <div key={payment._id} className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-black/10 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="font-display text-xl tracking-[0.1em] text-gold-light">{payment.customer?.name}</p>
                  <p className="mt-2 text-sm text-[#f7e6bf]/70">{payment.transactionId || 'COD order'}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.3em]">
                  <span className="rounded-full bg-gold/10 px-4 py-2 text-gold-light">{formatCurrency(payment.total)}</span>
                  <span className="rounded-full border border-white/10 px-4 py-2">{statusLabel(payment.paymentStatus)}</span>
                  <span className="rounded-full border border-white/10 px-4 py-2">{payment.paymentMethod}</span>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </AdminShell>
  );
}
