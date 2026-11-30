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

  // Default to first category (Head Talking) so 9:16 reels display in their exact vertical frame immediately
  const [selectedCatId, setSelectedCatId] = useState<string | null>(
    activeCategoryId ?? (publishedCategories[0]?.id || null)
  );

  useEffect(() => {
    if (activeCategoryId) {
      setSelectedCatId(activeCategoryId);
    }
  }, [activeCategoryId]);

  const handleSelectTab = (id: string | null) => {
    setSelectedCatId(id);
    onSelectCategory?.(id);
  };

  const selectedCategory = publishedCategories.find((c) => c.id === selectedCatId);

  // Filter works based on selected category tab
  const displayedWorks = selectedCategory
    ? works
        .filter((w) => w.published && w.categoryId === selectedCategory.id)
        .sort((a, b) => a.displayOrder - b.displayOrder)
    : works
        .filter((w) => w.published)
        .sort((a, b) => a.displayOrder - b.displayOrder);

  const isCategoryVertical =
    selectedCategory?.slug.includes('head-talking') ||
    selectedCategory?.slug.includes('real-estate');

  const verticalWorks = works
    .filter(
      (w) =>
        w.published &&
        (w.aspectRatio === '9:16' ||
          w.categoryId === 'cat-head-talking' ||
          w.categoryId === 'cat-real-estate')
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const horizontalWorks = works
    .filter(
      (w) =>
        w.published &&
        w.aspectRatio !== '9:16' &&
        w.categoryId !== 'cat-head-talking' &&
        w.categoryId !== 'cat-real-estate'
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section
      id="works"
      className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 pt-4 pb-28 scroll-mt-24"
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

      {/* Category Filter Pills (In-Place on Page, No Full-Page Modal) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
        <button
          type="button"
          onClick={() => handleSelectTab(null)}
          className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all whitespace-nowrap border ${
            selectedCatId === null
              ? 'bg-[#10b981] text-black border-[#10b981] shadow-[0_4px_16px_rgba(16,185,129,0.35)] scale-[1.02]'
              : 'bg-[var(--surface)] text-[var(--dark)] border-[var(--border)] hover:border-[#10b981]/60'
          }`}
        >
          <span>ALL REELS</span>
          <span className="ml-1.5 opacity-70 text-[10px]">({works.filter((w) => w.published).length})</span>
        </button>

        {publishedCategories.map((cat) => {
          const count = works.filter((w) => w.published && w.categoryId === cat.id).length;
          const active = selectedCatId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectTab(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all whitespace-nowrap border ${
                active
                  ? 'bg-[#10b981] text-black border-[#10b981] shadow-[0_4px_16px_rgba(16,185,129,0.35)] scale-[1.02]'
                  : 'bg-[var(--surface)] text-[var(--dark)] border-[var(--border)] hover:border-[#10b981]/60'
              }`}
            >
              <span>{cat.shortTitle}</span>
              <span className="ml-1.5 opacity-70 text-[10px]">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Category Banner if specific category is selected */}
      {selectedCategory && (
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <CategoryBadgeGraphic iconKey={selectedCategory.iconKey} />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-wider text-[#10b981]">
                  CATEGORY REELS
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

      {/* Inline Videos: Clean Separation of 9:16 and 16:9 Frames */}
      {selectedCategory ? (
        displayedWorks.length > 0 ? (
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
        )
      ) : (
        /* If ALL REELS is selected: Clean separation between 9:16 Vertical Reels and 16:9 Widescreen */
        <div className="space-y-12">
          {verticalWorks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                <h4 className="font-display font-extrabold text-sm uppercase tracking-wider text-[var(--dark)]">
                  9:16 Vertical Creator Reels
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                {verticalWorks.map((work) => (
                  <LiveVideoTile
                    key={work.id}
                    work={work}
                    isVerticalDefault={true}
                  />
                ))}
              </div>
            </div>
          )}

          {horizontalWorks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                <h4 className="font-display font-extrabold text-sm uppercase tracking-wider text-[var(--dark)]">
                  16:9 Motion Graphics &amp; SaaS Showcases
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {horizontalWorks.map((work) => (
                  <LiveVideoTile
                    key={work.id}
                    work={work}
                    isVerticalDefault={false}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
