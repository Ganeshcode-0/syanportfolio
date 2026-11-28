import React from 'react';
import { notFound } from 'next/navigation';
import { readPortfolioData } from '@/lib/server-store';
import { CategoryWorksClient } from '@/components/CategoryWorksClient';

export const dynamic = 'force-dynamic';

export default async function CategoryWorksPage({
  params,
}: {
  params: { slug: string };
}) {
  const data = await readPortfolioData();
  const category = data.categories.find(
    (c) => c.slug === params.slug && c.published
  );

  if (!category) {
    notFound();
  }

  const works = data.works.filter((w) => w.categoryId === category.id);

  return (
    <CategoryWorksClient
      profile={data.profile}
      category={category}
      allCategories={data.categories}
      works={works}
      contact={data.contact}
    />
  );
}
