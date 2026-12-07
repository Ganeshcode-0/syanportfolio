'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Brain,
  Zap,
  Layers,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import { Category, ContactSettings, ProfileConfig, VideoWork } from '@/types/portfolio';
import { ScrollReveal3D } from './ScrollReveal3D';

interface ServicesWhyMeSectionProps {
  categories: Category[];
  works: VideoWork[];
  contact: ContactSettings;
  onSelectCategory: (catId: string) => void;
}

export function ServicesSection({
  categories,
  works,
  contact,
  onSelectCategory,
}: ServicesWhyMeSectionProps) {
  const [gradeSplit, setGradeSplit] = useState(55);
  const stickyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const publishedCategories = categories
    .filter((c) => c.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;

    const updateCards = () => {
      rafId = 0;
      const count = publishedCategories.length;
      if (count === 0) return;

      const vh = window.innerHeight || 800;
      const rects = stickyRefs.current.slice(0, count).map((el) =>
        el ? el.getBoundingClientRect() : null
      );

      for (let i = 0; i < count; i++) {
        const inner = innerRefs.current[i];
        const rect = rects[i];
        if (!inner || !rect) continue;

        const stickyTop = 82 + i * 16;
        let stackProgress = 0;
        const nextRect = rects[i + 1];
        if (nextRect) {
          const dist = nextRect.top - stickyTop;
          stackProgress = Math.min(1, Math.max(0, 1 - dist / 460));
        }

        // Subtle 3D entry pitch when arriving from bottom of viewport
        const enterStart = vh * 0.62;
        const enterSpan = vh * 0.38 || 300;
        const enterProgress =
          rect.top > enterStart
            ? Math.min(1, Math.max(0, (rect.top - enterStart) / enterSpan))
            : 0;

        const scale = 1 - stackProgress * 0.065 - enterProgress * 0.03;
        const rotateX = stackProgress * 5.5 - enterProgress * 5.5;
        const translateY = -stackProgress * 10 + enterProgress * 18;
        const opacity = 1 - stackProgress * 0.16;

        inner.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        inner.style.opacity = opacity.toFixed(3);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateCards);
      }
    };

    updateCards();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [publishedCategories.length]);

  const baseWa =
    contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/'
      ? contact.whatsappUrl
      : 'https://wa.me/919381488479';

  const buildBookUrl = (serviceName: string) => {
    const sep = baseWa.includes('?') ? '&' : '?';
    return `${baseWa}${sep}text=${encodeURIComponent(
      `Hi SAYN EDITS! I want to book an edit for ${serviceName}.`
    )}`;
  };

  return (
      <section
        id="services"
        className="relative w-full max-w-[1100px] mx-auto px-4 sm:px-8 py-14 sm:py-20 scroll-mt-24 overflow-x-clip"
      >
        <ScrollReveal3D className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--muted)] mb-4">
            Services
          </div>
          <h2 className="font-display font-bold tracking-tight text-3xl sm:text-5xl text-[var(--dark)]">
            Our best Services
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            Everything you need to scale your content
          </p>
        </ScrollReveal3D>

        <div className="relative perspective-1200 pb-6 sm:pb-10">
          {publishedCategories.map((cat, idx) => {
            const leadWork = works
              .filter((w) => w.published && w.categoryId === cat.id)
              .sort((a, b) => a.displayOrder - b.displayOrder)[0];
            const isColorSliderCard = idx === publishedCategories.length - 1;
            const stickyTopPx = 82 + idx * 16;

            return (
              <div
                key={cat.id}
                ref={(el) => {
                  stickyRefs.current[idx] = el;
                }}
                className="sticky mb-8 sm:mb-10 last:mb-0"
                style={{ top: `${stickyTopPx}px`, zIndex: 10 + idx }}
              >
                <div
                  ref={(el) => {
                    innerRefs.current[idx] = el;
                  }}
                  style={{
                    transformOrigin: 'center top',
                    willChange: 'transform, opacity',
                  }}
                  className="rounded-[28px] bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/50 p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center transition-colors shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]"
                >
                {/* Left Copy + Orange Book Edit Button */}
                <div className="lg:col-span-6 space-y-4 text-left">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[var(--dark)]">
                    {cat.shortTitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {cat.tagline}{' '}
                    {cat.packages?.[1]?.features?.slice(0, 2).join(', ')}.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={buildBookUrl(cat.shortTitle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center whitespace-nowrap px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-xs shadow-[0_4px_14px_rgba(249,115,22,0.35)] hover:scale-[1.02] transition-all"
                    >
                      Book Edit
                    </a>

                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[var(--border)] hover:border-[#10b981] text-xs font-semibold text-[var(--dark)] transition-colors"
                    >
                      <span>View Samples</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#10b981]" />
                    </button>
                  </div>
                </div>

                {/* Right Rounded Visual Preview Box */}
                <div className="lg:col-span-6">
                  {isColorSliderCard && leadWork?.posterUrl ? (
                    <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 bg-black select-none">
                      {/* Raw / Before Layer */}
                      <img
                        src={leadWork.posterUrl}
                        alt={`${cat.shortTitle} before grade`}
                        className="absolute inset-0 w-full h-full object-cover grayscale contrast-75 brightness-90"
                      />
                      {/* Graded / After Clipped Layer */}
                      <div
                        className="absolute inset-0 overflow-hidden"
                        style={{ clipPath: `inset(0 ${100 - gradeSplit}% 0 0)` }}
                      >
                        <img
                          src={leadWork.posterUrl}
                          alt={`${cat.shortTitle} after grade`}
                          className="w-full h-full object-cover saturate-150 contrast-110"
                        />
                      </div>

                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] font-semibold text-white">
                        After
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] font-semibold text-slate-300">
                        Before
                      </span>

                      <div
                        className="absolute inset-y-0 w-0.5 bg-white pointer-events-none"
                        style={{ left: `${gradeSplit}%` }}
                      >
                        <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <input
                        type="range"
                        min={15}
                        max={85}
                        value={gradeSplit}
                        onChange={(e) => setGradeSplit(Number(e.target.value))}
                        aria-label="Color grading before and after slider"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                      />
                    </div>
                  ) : (
                    <div
                      onClick={() => onSelectCategory(cat.id)}
                      className="cursor-pointer group relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[#10b981]/25 hover:border-[#10b981]/70 bg-black transition-colors"
                    >
                      {leadWork?.posterUrl ? (
                        <img
                          src={leadWork.posterUrl}
                          alt={cat.shortTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0c291b] via-[#06140e] to-black flex items-center justify-center">
                          <span className="font-display font-bold text-sm text-[#4ade80]">
                            {cat.shortTitle}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white font-semibold">
                        <span>{leadWork?.title || cat.shortTitle}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#10b981] text-black text-[10px] font-extrabold">
                          {leadWork?.aspectRatio || '16:9'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              </div>
            );
          })}
        </div>
      </section>
  );
}

export function WhyMeSection({ profile }: { profile?: ProfileConfig }) {
  const cards =
    profile?.whyMeCards && profile.whyMeCards.length >= 3
      ? profile.whyMeCards
      : [
          {
            id: 'why-1',
            title: 'Psychology-Driven',
            desc: 'I edit based on viewer retention graphs to keep eyes on the screen.',
          },
          {
            id: 'why-2',
            title: 'Native Style',
            desc: 'I know the difference between an Instagram Reels "Zoom-cut", a 3D Motion title sequence, and a luxury Real Estate walkthrough.',
          },
          {
            id: 'why-3',
            title: 'Fast Turnaround',
            desc: '48–72 hour delivery for short-form content. No more missed upload dates.',
          },
        ];

  return (
      <section className="relative w-full max-w-[1100px] mx-auto px-4 sm:px-8 py-14 sm:py-20 overflow-x-clip">
        <ScrollReveal3D className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--muted)] mb-4">
            Why Me
          </div>
          <h2 className="font-display font-bold tracking-tight text-3xl sm:text-5xl text-[var(--dark)]">
            {profile?.whyMeHeading || 'More than just "cutting" footage.'}
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            {profile?.whyMeSubheading ||
              'Every frame is shaped with intention — from clean cuts and motion to balanced color and sound.'}
          </p>
        </ScrollReveal3D>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch perspective-1200">
          {/* Left Tall Card */}
          <ScrollReveal3D
            variant="tilt-left"
            delay={40}
            className="lg:col-span-5 flex"
          >
            <div className="w-full min-h-[380px] sm:min-h-[460px] rounded-[28px] bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/45 card-3d-hover p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 60% 28%, rgba(16,185,129,0.22) 0%, transparent 65%)',
                }}
              />

              <div className="relative z-10 w-11 h-11 rounded-xl bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.45)]">
                <Brain className="w-5 h-5" />
              </div>

              <div className="relative z-10 space-y-2 mt-auto pt-24">
                <h3 className="font-display font-bold text-2xl text-[var(--dark)]">
                  {cards[0].title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">
                  {cards[0].desc}
                </p>
              </div>
            </div>
          </ScrollReveal3D>

          {/* Right Stacked 2 Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-5">
            <ScrollReveal3D variant="tilt-right" delay={110}>
              <div className="h-full rounded-[28px] bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/45 card-3d-hover p-7 sm:p-8 flex flex-col justify-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--dark)] mb-1.5">
                    {cards[1].title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {cards[1].desc}
                  </p>
                </div>
              </div>
            </ScrollReveal3D>

            <ScrollReveal3D variant="tilt-right" delay={180}>
              <div className="h-full rounded-[28px] bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/45 card-3d-hover p-7 sm:p-8 flex flex-col justify-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--dark)] mb-1.5">
                    {cards[2].title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {cards[2].desc}
                  </p>
                </div>
              </div>
            </ScrollReveal3D>
          </div>
        </div>
      </section>
  );
}
