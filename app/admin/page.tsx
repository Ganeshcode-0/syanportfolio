import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { readInquiries, readPortfolioData } from '@/lib/server-store';
import { getStorageMode } from '@/lib/cloud-kv';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect('/admin/login');
  }

  const [data, inquiries] = await Promise.all([
    readPortfolioData(),
    readInquiries(),
  ]);

  const storageMode = getStorageMode();
  const isVercel = Boolean(process.env.VERCEL);

  return (
    <AdminDashboardClient
      initialData={data}
      initialInquiries={inquiries}
      adminEmail={session.email || 'admin@syanedits.com'}
      storageMode={storageMode}
      isVercel={isVercel}
    />
  );
}
