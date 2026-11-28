'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Film,
} from 'lucide-react';
import { Category, VideoWork } from '@/types/portfolio';
import { LiveVideoTile } from './LiveVideoTile';
import { VideoEmbed } from './VideoEmbed';

interface CategoryVideosModalProps {
  categories: Category[];
  works: VideoWork[];
  activeCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
  onClose: () => void;
}

/**
 * Opens right over the Hero / page when the user clicks a Hero category card
 * or its live preview thumbnail, showing all videos in that category auto-playing.
 */
export function CategoryVideosModal({
  categories,
  works,
  activeCategoryId,
  onSelectCategory,
  onClose,
}: CategoryVideosModalProps) {
  const [expandedWork, setExpandedWork] = useState<VideoWork | null>(null);

  useEffect(() => {
    setExpandedWork(null);
  }, [activeCategoryId]);

  useEffect(() => {
    if (!activeCategoryId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (expandedWork) setExpandedWork(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCategoryId, expandedWork, onClose]);

  if (!activeCategoryId) return null;

  const publishedCategories = categories
    .filter((c) => c.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const currentCategory =
    publishedCategories.find((c) => c.id === activeCategoryId) ||
    publishedCategories[0];

  if (!currentCategory) return null;

  const categoryWorks = works
    .filter((w) => w.published && w.categoryId === currentCategory.id)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const isVerticalCategory =
    currentCategory.slug.includes('head-talking') ||
    currentCategory.slug.includes('real-estate');

  const cycleExpanded = (dir: -1 | 1) => {
    if (!expandedWork || categoryWorks.length === 0) return;
    const idx = categoryWorks.findIndex((w) => w.id === expandedWork.id);
    if (idx === -1) return;
    const nextIdx = (idx + dir + categoryWorks.length) % categoryWorks.length;
    setExpandedWork(categoryWorks[nextIdx]);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${currentCategory.shortTitle} videos`}
        className="w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#0c0c12] border border-white/15 p-5 sm:p-8 shadow-[0_24px_80px_rgba(16,185,129,0.35)] text-white relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-white/10 pr-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10b981]/20 border border-[#10b981]/45 text-[#86efac] text-[10px] font-bold tracking-widest uppercase mb-2">
              <Sparkles className="w-3 h-3" />
              <span>LIVE AUTO-LOOP</span>
            </div>
            <h2 className="font-display font-black uppercase text-2xl sm:text-3xl tracking-tight text-white">
              {currentCategory.shortTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {publishedCategories.map((cat) => {
              const active = cat.id === currentCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${
                    active
                      ? 'bg-[#10b981] text-black font-extrabold border-[#10b981]'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:border-[#10b981]/60'
                  }`}
                >
                  {cat.shortTitle}
                </button>
              );
            })}

            <Link
              href={`/works/${currentCategory.slug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/15 hover:border-[#10b981] text-xs font-bold text-[#86efac]"
            >
              <span>Full Page</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close category videos"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-[#10b981] hover:text-black text-white flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Single Video Expanded Focus View OR All Category Auto-Looping Videos */}
        {expandedWork ? (
          <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-6 items-center">
            <VideoEmbed
              videoUrl={expandedWork.videoUrl}
              posterUrl={expandedWork.posterUrl}
              title={expandedWork.title}
              aspectRatio={expandedWork.aspectRatio}
              autoPlay
            />

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setExpandedWork(null)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#86efac] hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to {currentCategory.shortTitle} Videos</span>
              </button>

              <h3 className="font-display font-black text-2xl text-white">
                {expandedWork.title}
              </h3>
              <p className="text-xs font-semibold text-slate-400">
                {currentCategory.shortTitle} • {expandedWork.aspectRatio} •{' '}
                {expandedWork.durationLabel}
              </p>
              <p className="text-sm leading-relaxed text-slate-300">
                {expandedWork.description}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => cycleExpanded(-1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-xs font-bold text-white hover:border-[#10b981]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => cycleExpanded(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-xs font-extrabold text-black"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : categoryWorks.length > 0 ? (
          <div
            className={`grid gap-5 ${
              isVerticalCategory
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {categoryWorks.map((work) => (
              <LiveVideoTile
                key={work.id}
                work={work}
                isVerticalDefault={isVerticalCategory}
                onExpand={(w) => setExpandedWork(w)}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <Film className="w-10 h-10 text-[#10b981] mx-auto mb-3" />
            <p className="text-sm text-slate-300">
              No videos in {currentCategory.shortTitle} yet. Add links in /admin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
