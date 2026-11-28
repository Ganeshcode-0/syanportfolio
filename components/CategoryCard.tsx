'use client';

import React from 'react';
import { ArrowRight, Film, RotateCw } from 'lucide-react';
import { Category, VideoWork } from '@/types/portfolio';
import { CategoryBadgeGraphic } from './CategoryBadgeGraphic';
import { LiveVideoTile } from './LiveVideoTile';

interface CategoryCardProps {
  category: Category;
  works: VideoWork[];
  onOpenCategory: (categoryId: string) => void;
}

export function CategoryCard({
  category,
  works,
  onOpenCategory,
}: CategoryCardProps) {
  const publishedWorks = works
    .filter((w) => w.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <button
      type="button"
      onClick={() => onOpenCategory(category.id)}
      className="group w-full text-left block rounded-[28px] bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/80 p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 shadow-[0_10px_30px_rgba(0,0,0,0.16)] hover:shadow-[0_14px_38px_rgba(16,185,129,0.3)] relative overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 pb-4">
        <CategoryBadgeGraphic iconKey={category.iconKey} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-bold tracking-wider uppercase text-[#10b981] flex items-center gap-1">
              <RotateCw
                className="w-2.5 h-2.5 animate-spin"
                style={{ animationDuration: '5s' }}
              />
              <span>LIVE PREVIEW</span>
            </span>
          </div>
          <h3 className="font-display font-black text-base sm:text-lg uppercase text-[var(--dark)] group-hover:text-[#10b981] transition-colors truncate">
            {category.shortTitle}
          </h3>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {publishedWorks.length}{' '}
            {publishedWorks.length === 1 ? 'Video' : 'Videos'}
          </p>
        </div>

        <div className="w-10 h-10 rounded-full border border-[var(--border)] group-hover:border-[#10b981] group-hover:bg-[#10b981] text-[var(--dark)] group-hover:text-black flex items-center justify-center transition-all duration-300 group-hover:translate-x-1 shrink-0">
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>

      {/* Clean Optimized Video Preview Strip (Instant 60fps Scrolling) */}
      <div className="pt-3.5 border-t border-[var(--border)]">
        {publishedWorks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {publishedWorks.slice(0, 3).map((work) => (
              <div
                key={work.id}
                className="aspect-video relative rounded-xl overflow-hidden border border-[var(--border)] group-hover:border-[#10b981]/60 bg-black shadow-sm"
              >
                {work.posterUrl ? (
                  <img
                    src={work.posterUrl}
                    alt={work.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#072418]">
                    <Film className="w-4 h-4 text-[#4ade80]" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
                <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-black/75 border border-[#10b981]/60 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                  <span className="text-[8px] font-bold tracking-wider uppercase text-white">
                    {work.aspectRatio}
                  </span>
                </div>
                <div className="absolute bottom-1.5 left-2 right-2 text-[9px] font-bold text-white truncate drop-shadow-sm">
                  {work.title}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 opacity-45">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="aspect-video rounded-xl bg-black/30 border border-[var(--border)] flex items-center justify-center"
              >
                <Film className="w-3.5 h-3.5 text-[#10b981]" />
              </div>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}
