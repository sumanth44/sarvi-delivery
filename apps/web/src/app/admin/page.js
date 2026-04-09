import { Suspense } from 'react';
import AdminDashboardV2 from '@/components/admin/admin-dashboard-v2';

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#2c0a12]" />}>
      <AdminDashboardV2 />
    </Suspense>
  );
}
