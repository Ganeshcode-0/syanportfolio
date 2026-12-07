'use client';

import React, { useState, useEffect } from 'react';
import { Film } from 'lucide-react';
import { Category, VideoWork } from '@/types/portfolio';
import { LiveVideoTile } from './LiveVideoTile';
import { ScrollReveal3D } from './ScrollReveal3D';

interface WorksSectionProps {
  categories: Category[];
  works: VideoWork[];
  activeCategoryId?: string | null;
  onSelectCategory?: (categoryId: string | null) => void;
}

export function WorksSection({
  categories,
  works,
  activeCategoryId = null,
  onSelectCategory,
}: WorksSectionProps) {
  const publishedCategories = categories
    .filter((c) => c.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  // Default to first category (Head Talking) - Never show all videos at once
  const [selectedCatId, setSelectedCatId] = useState<string>(
    activeCategoryId || publishedCategories[0]?.id || 'cat-head-talking'
  );

  useEffect(() => {
    if (activeCategoryId) {
      setSelectedCatId(activeCategoryId);
    }
  }, [activeCategoryId]);

  const handleSelectTab = (id: string) => {
    setSelectedCatId(id);
    onSelectCategory?.(id);
  };

  const selectedCategory =
    publishedCategories.find((c) => c.id === selectedCatId) ||
    publishedCategories[0];

  // Show ONLY videos belonging to the active category
  const displayedWorks = works
    .filter((w) => w.published && w.categoryId === selectedCategory?.id)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const isCategoryVertical =
    selectedCategory?.slug.includes('head-talking') ||
    selectedCategory?.slug.includes('real-estate');

  return (
    <section
      id="works"
      className="relative w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-14 sm:py-20 scroll-mt-24"
    >
      {/* CreatorCut Centered Projects Header */}
      <ScrollReveal3D className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
        <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--muted)] mb-4">
          Projects
        </div>
        <h2 className="font-display font-bold tracking-tight text-3xl sm:text-5xl text-[var(--dark)]">
          Selected Editing Work
        </h2>
        <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
          A showcase of visual styles and creative editing across short-form reels and widescreen showcases.
        </p>
      </ScrollReveal3D>

      {/* Category Tabs: One Category At A Time (Orange Active) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 pb-4 mb-8">
        {publishedCategories.map((cat) => {
          const count = works.filter((w) => w.published && w.categoryId === cat.id).length;
          const active = selectedCategory?.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectTab(cat.id)}
              className={`px-5 py-2 rounded-full text-xs font-extrabold tracking-wide transition-all whitespace-nowrap border ${
                active
                  ? 'bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black border-[#f97316] shadow-[0_4px_16px_rgba(249,115,22,0.4)]'
                  : 'bg-[var(--surface)] text-[var(--dark)] border-[#f97316]/35 hover:border-[#f97316] hover:text-[#fb923c]'
              }`}
            >
              <span>{cat.shortTitle}</span>
              <span className="ml-1.5 opacity-70 text-[10px]">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Videos Grid for Selected Category ONLY: Exact Frame Matching */}
      {displayedWorks.length > 0 ? (
        <div
          className={`grid gap-5 sm:gap-6 ${
            isCategoryVertical
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {displayedWorks.map((work, idx) => (
            <ScrollReveal3D
              key={work.id}
              variant="zoom-depth"
              delay={Math.min(idx * 65, 260)}
              className="card-3d-hover rounded-[22px]"
            >
              <LiveVideoTile
                work={work}
                isVerticalDefault={isCategoryVertical}
              />
            </ScrollReveal3D>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl bg-[var(--surface)] border border-[var(--border)]">
          <Film className="w-10 h-10 text-[#10b981] mx-auto mb-3" />
          <h4 className="font-bold text-base text-[var(--dark)]">No videos published in this category</h4>
          <p className="text-xs text-[var(--muted)] mt-1">
            Add video links in /admin anytime to showcase here.
          </p>
        </div>
      )}
    </section>
  );
}
