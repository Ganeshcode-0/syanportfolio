'use client';

import React from 'react';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { Category, VideoWork } from '@/types/portfolio';
import { CategoryCard } from './CategoryCard';

interface WorksSectionProps {
  categories: Category[];
  works: VideoWork[];
  onOpenCategory: (categoryId: string) => void;
}

export function WorksSection({
  categories,
  works,
  onOpenCategory,
}: WorksSectionProps) {
  const publishedCategories = categories
    .filter((c) => c.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section
      id="works"
      className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 pt-4 pb-28"
    >
      <div className="flex items-center mb-6 sm:mb-8">
        <div className="glass-nav-pill px-5 py-2.5 inline-flex items-center gap-3 text-xs sm:text-sm font-bold tracking-widest uppercase text-[var(--dark)]">
          <FolderKanban className="w-4 h-4 text-[#7c3aed]" />
          <span>EXPLORE MY WORKS</span>
          <span className="w-5 h-5 rounded-full bg-[#7c3aed]/20 border border-[#7c3aed]/40 flex items-center justify-center">
            <ArrowRight className="w-3 h-3 text-[#7c3aed]" />
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {publishedCategories.map((cat) => (
          <CategoryCard
            key={cat.id}
            category={cat}
            works={works.filter((w) => w.categoryId === cat.id)}
            onOpenCategory={onOpenCategory}
          />
        ))}
      </div>
    </section>
  );
}
