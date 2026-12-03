'use client';

import React, { useState, useEffect } from 'react';
import { ArrowRight, FolderKanban, Film, Sparkles } from 'lucide-react';
import { Category, VideoWork } from '@/types/portfolio';
import { CategoryBadgeGraphic } from './CategoryBadgeGraphic';
import { LiveVideoTile } from './LiveVideoTile';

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
      className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 pt-4 pb-16 sm:pb-20 scroll-mt-24"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div className="glass-nav-pill px-5 py-2.5 inline-flex items-center gap-3 text-xs sm:text-sm font-bold tracking-widest uppercase text-[var(--dark)] self-start">
          <FolderKanban className="w-4 h-4 text-[#10b981]" />
          <span>EXPLORE MY WORKS</span>
          <span className="w-5 h-5 rounded-full bg-[#10b981]/20 border border-[#10b981]/40 flex items-center justify-center">
            <ArrowRight className="w-3 h-3 text-[#10b981]" />
          </span>
        </div>

        <span className="text-xs text-[var(--muted)] font-medium">
          Tap any video to play inline • Clean audio &amp; zero YouTube clutter
        </span>
      </div>

      {/* Category Tabs: One Category At A Time */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-3 mb-8 no-scrollbar">
        {publishedCategories.map((cat) => {
          const count = works.filter((w) => w.published && w.categoryId === cat.id).length;
          const active = selectedCategory?.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectTab(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all whitespace-nowrap border ${
                active
                  ? 'bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black border-[#f97316] shadow-[0_4px_16px_rgba(249,115,22,0.4)] scale-[1.02]'
                  : 'bg-[var(--surface)] text-[var(--dark)] border-[#f97316]/35 hover:border-[#f97316] hover:text-[#fb923c]'
              }`}
            >
              <span>{cat.shortTitle}</span>
              <span className="ml-1.5 opacity-70 text-[10px]">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Category Header Banner */}
      {selectedCategory && (
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <CategoryBadgeGraphic iconKey={selectedCategory.iconKey} />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-wider text-[#10b981]">
                  {isCategoryVertical ? '📱 9:16 VERTICAL REELS' : '🎬 16:9 WIDESCREEN SHOWCASE'}
                </span>
              </div>
              <h3 className="font-display font-black text-xl sm:text-2xl uppercase text-[var(--dark)]">
                {selectedCategory.name}
              </h3>
              <p className="text-xs text-[var(--muted)] max-w-xl mt-1">
                {selectedCategory.tagline}
              </p>
            </div>
          </div>

          <div className="self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-black/60 border border-white/10 text-xs font-bold text-[#86efac]">
            {displayedWorks.length} {displayedWorks.length === 1 ? 'Reel' : 'Reels'}
          </div>
        </div>
      )}

      {/* Videos Grid for Selected Category ONLY: Exact Frame Matching */}
      {displayedWorks.length > 0 ? (
        <div
          className={`grid gap-5 sm:gap-6 ${
            isCategoryVertical
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {displayedWorks.map((work) => (
            <LiveVideoTile
              key={work.id}
              work={work}
              isVerticalDefault={isCategoryVertical}
            />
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
