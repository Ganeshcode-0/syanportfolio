'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Film,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Category, ContactSettings, ProfileConfig, VideoWork } from '@/types/portfolio';
import { Navbar } from './Navbar';
import { ContactSection } from './ContactSection';
import { VideoEmbed } from './VideoEmbed';
import { LiveVideoTile } from './LiveVideoTile';

interface CategoryWorksClientProps {
  profile: ProfileConfig;
  category: Category;
  allCategories: Category[];
  works: VideoWork[];
  contact: ContactSettings;
}

export function CategoryWorksClient({
  profile,
  category,
  allCategories,
  works,
  contact,
}: CategoryWorksClientProps) {
  const [modalWorkId, setModalWorkId] = useState<string | null>(null);

  const publishedWorks = works
    .filter((w) => w.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const isVerticalCategory =
    category.slug.includes('head-talking') ||
    category.slug.includes('real-estate');

  const modalWork = publishedWorks.find((w) => w.id === modalWorkId) || null;

  function cycleModal(dir: -1 | 1) {
    if (!modalWork || publishedWorks.length === 0) return;
    const idx = publishedWorks.findIndex((w) => w.id === modalWork.id);
    if (idx === -1) return;
    const nextIdx = (idx + dir + publishedWorks.length) % publishedWorks.length;
    setModalWorkId(publishedWorks[nextIdx].id);
  }

  return (
    <div className="min-h-screen flex flex-col pb-28">
      <Navbar
        monogram={profile.monogram}
        brandName={`${profile.line1} ${profile.line2}`}
      />

      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-8 pt-28 sm:pt-32">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <Link
            href="/#works"
            className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981] text-xs font-bold tracking-wider uppercase text-[var(--dark)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#10b981]" />
            <span>All Categories</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {allCategories
              .filter((c) => c.published)
              .map((cat) => {
                const active = cat.id === category.id;
                return (
                  <Link
                    key={cat.id}
                    href={`/works/${cat.slug}`}
                    className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase border transition-all ${
                      active
                        ? 'bg-[#10b981] text-black font-extrabold border-[#10b981] shadow-[0_4px_16px_rgba(16,185,129,0.4)]'
                        : 'bg-[var(--surface)] text-[var(--body)] border-[var(--border)] hover:border-[#10b981]'
                    }`}
                  >
                    {cat.shortTitle}
                  </Link>
                );
              })}
          </div>
        </div>

        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-9 mb-8 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
            }}
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10b981]/15 border border-[#10b981]/35 text-[#4ade80] text-[11px] font-bold tracking-widest uppercase mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>LIVE AUTO-LOOP</span>
              </div>
              <h1 className="font-display font-black uppercase text-3xl sm:text-5xl tracking-tight text-[var(--dark)]">
                {category.shortTitle}
              </h1>
            </div>

            <span className="text-xs font-bold tracking-wider uppercase text-[var(--muted)]">
              {publishedWorks.length}{' '}
              {publishedWorks.length === 1 ? 'Video' : 'Videos'}
            </span>
          </div>
        </div>

        {publishedWorks.length > 0 ? (
          <div
            className={`grid gap-6 ${
              isVerticalCategory
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {publishedWorks.map((work) => (
              <LiveVideoTile
                key={work.id}
                work={work}
                isVerticalDefault={isVerticalCategory}
                onExpand={(w) => setModalWorkId(w.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-12 text-center">
            <Film className="w-10 h-10 text-[#10b981] mx-auto mb-3" />
            <p className="font-display font-bold text-lg text-[var(--dark)]">
              No videos in {category.shortTitle} yet.
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">
              Add videos in{' '}
              <Link href="/admin/login" className="text-[#10b981] underline">
                /admin
              </Link>
              .
            </p>
          </div>
        )}
      </main>

      {modalWork && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setModalWorkId(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl bg-[#111116] border border-white/15 p-5 sm:p-7 relative shadow-2xl max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalWorkId(null)}
              aria-label="Close Video Player"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-[#10b981] hover:text-black text-white flex items-center justify-center transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-6 items-center">
              <VideoEmbed
                videoUrl={modalWork.videoUrl}
                posterUrl={modalWork.posterUrl}
                title={modalWork.title}
                aspectRatio={modalWork.aspectRatio}
                autoPlay
              />

              <div className="flex flex-col gap-4 pr-2">
                <span className="text-xs font-bold tracking-wider uppercase text-[#4ade80]">
                  {category.shortTitle} • {modalWork.aspectRatio}
                </span>
                <h3 className="font-display font-black text-2xl text-white">
                  {modalWork.title}
                </h3>
                {modalWork.description && (
                  <p className="text-sm leading-relaxed text-slate-300">
                    {modalWork.description}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => cycleModal(-1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-xs font-bold text-white hover:border-[#10b981]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleModal(1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-xs font-extrabold text-black"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ContactSection
        contact={contact}
        categories={allCategories}
        preselectedCategory={category.shortTitle}
      />
    </div>
  );
}
