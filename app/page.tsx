import React from 'react';
import { readPortfolioData } from '@/lib/server-store';
import { PortfolioPageClient } from '@/components/PortfolioPageClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await readPortfolioData();
  return <PortfolioPageClient data={data} />;
}
