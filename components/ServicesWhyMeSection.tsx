'use client';

import React from 'react';
import {
  ArrowRight,
  Brain,
  Zap,
  Layers,
  Sparkles,
  Check,
  MessageCircle,
} from 'lucide-react';
import { Category, ContactSettings } from '@/types/portfolio';
import { CategoryBadgeGraphic } from './CategoryBadgeGraphic';

interface ServicesWhyMeSectionProps {
  categories: Category[];
  contact: ContactSettings;
  onSelectCategory: (catId: string) => void;
}

export function ServicesWhyMeSection({
  categories,
  contact,
  onSelectCategory,
}: ServicesWhyMeSectionProps) {
  const publishedCategories = categories
    .filter((c) => c.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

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
    <>
      {/* SERVICES SECTION (CreatorCut "Our best Services" flow with green theme + orange CTAs) */}
      <section
        id="services"
        className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 py-14 sm:py-20 scroll-mt-24"
      >
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#10b981] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span>SERVICES</span>
          </div>
          <h2 className="font-display font-black uppercase text-3xl sm:text-5xl tracking-tight text-[var(--dark)]">
            Our Best <span className="text-[#10b981]">Services.</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            Everything you need to scale viewer retention, visual polish, and watch time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {publishedCategories.map((cat, idx) => {
            const highlights =
              cat.packages?.[1]?.features ||
              cat.packages?.[0]?.features ||
              [];
            return (
              <div
                key={cat.id}
                className="group rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/70 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm transition-all duration-300 relative overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 70%)',
                  }}
                />

                <div className="relative z-10 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <CategoryBadgeGraphic iconKey={cat.iconKey} />
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#10b981]">
                          0{idx + 1} • SPECIALTY
                        </span>
                        <h3 className="font-display font-black text-xl sm:text-2xl uppercase text-[var(--dark)]">
                          {cat.shortTitle}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--body)]">
                    {cat.tagline}
                  </p>

                  {highlights.length > 0 && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {highlights.slice(0, 4).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-[var(--muted)]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#10b981] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border)]">
                  <a
                    href={buildBookUrl(cat.shortTitle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-xs uppercase tracking-wider px-5 py-2.5 rounded-full shadow-[0_4px_14px_rgba(249,115,22,0.35)] hover:scale-[1.02] transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-black" />
                    <span>Book Edit</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[var(--border)] hover:border-[#10b981] text-xs font-bold uppercase tracking-wider text-[var(--dark)] transition-colors"
                  >
                    <span>Watch Samples</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#10b981]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* WHY ME BENTO SECTION (CreatorCut "More than just cutting footage.") */}
      <section className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#10b981] mb-4">
            <span>WHY SAYN EDITS</span>
          </div>
          <h2 className="font-display font-black uppercase text-3xl sm:text-5xl tracking-tight text-[var(--dark)]">
            More Than Just <span className="text-[#10b981]">&ldquo;Cutting&rdquo;</span> Footage.
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            Every frame is shaped with intention — from retention hooks and kinetic motion to balanced color and sound.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Tall Featured Bento Card */}
          <div className="lg:col-span-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/70 p-7 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden shadow-sm">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(16,185,129,0.22) 0%, transparent 70%)',
              }}
            />

            <div className="relative z-10 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.45)]">
                <Brain className="w-6 h-6" />
              </div>

              <h3 className="font-display font-black text-2xl sm:text-3xl uppercase text-[var(--dark)]">
                Psychology-Driven Retention
              </h3>

              <p className="text-sm leading-relaxed text-[var(--body)]">
                We edit around viewer retention graphs and the critical first 3 seconds — combining pattern interrupts, clean typography, and intentional SFX hits to keep eyes locked on screen.
              </p>
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-3 pt-4 border-t border-[var(--border)]">
              <div className="rounded-xl bg-black/5 dark:bg-black/40 border border-[var(--border)] p-3 text-center">
                <div className="font-display font-black text-lg text-[#10b981]">3s</div>
                <div className="text-[10px] font-semibold uppercase text-[var(--muted)]">Hook Lock</div>
              </div>
              <div className="rounded-xl bg-black/5 dark:bg-black/40 border border-[var(--border)] p-3 text-center">
                <div className="font-display font-black text-lg text-[#10b981]">4K</div>
                <div className="text-[10px] font-semibold uppercase text-[var(--muted)]">Master Out</div>
              </div>
              <div className="rounded-xl bg-black/5 dark:bg-black/40 border border-[var(--border)] p-3 text-center">
                <div className="font-display font-black text-lg text-[#10b981]">60fps</div>
                <div className="text-[10px] font-semibold uppercase text-[var(--muted)]">Motion</div>
              </div>
            </div>
          </div>

          {/* Right Two Stacked Bento Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-6">
            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/70 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 shadow-sm transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-[#10b981] text-black flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-black text-xl uppercase text-[var(--dark)] mb-1.5">
                  Format-Native Style
                </h3>
                <p className="text-sm leading-relaxed text-[var(--body)]">
                  We know the difference between an Instagram &ldquo;Zoom-cut&rdquo; reel, a crisp SaaS UI launch promo, a 3D motion graphic title opener, and a smooth architectural property walkthrough.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/70 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 shadow-sm transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-[#10b981] text-black flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                <Zap className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h3 className="font-display font-black text-xl uppercase text-[var(--dark)]">
                    48-Hour Rapid Turnaround
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
                    <Sparkles className="w-3 h-3" /> Reliable
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--body)]">
                  Consistent 48–72 hour delivery for short-form reels and structured project milestones for campaigns — zero missed upload dates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
