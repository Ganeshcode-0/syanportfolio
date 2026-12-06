'use client';

import React from 'react';
import { MessageCircle, Star } from 'lucide-react';
import { ContactSettings } from '@/types/portfolio';

interface ProcessProofSectionProps {
  contact: ContactSettings;
}

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Content Received',
    desc: 'Share your raw clips via Google Drive, Dropbox, or WhatsApp with reference style notes.',
    dots: 1,
  },
  {
    num: '02',
    title: 'Edit & Flow',
    desc: 'We craft tight retention cuts, kinetic captions, After Effects motion, SFX, and color grading.',
    dots: 2,
  },
  {
    num: '03',
    title: 'Revisions',
    desc: 'Quick feedback & revision rounds so every beat, transition, and text timing hits right.',
    dots: 3,
  },
  {
    num: '04',
    title: 'Delivery & Reuse',
    desc: 'Crisp 4K 9:16 Reels or 16:9 exports built for retention and ready to go viral.',
    dots: 4,
  },
];

const METRICS = [
  { value: '500+', label: 'Videos Delivered' },
  { value: '4K', label: 'Color & Audio Master' },
  { value: '99%', label: 'Client Satisfaction' },
  { value: '60+', label: 'Creators Supported' },
];

const TESTIMONIALS = [
  {
    name: 'Aarav Mehta',
    role: 'Tech & AI Creator',
    quote:
      'Working with SAYN EDITS made weekly production effortless — sharp retention cuts, clean motion graphics, and always delivered ahead of schedule.',
  },
  {
    name: 'Maya Rodriguez',
    role: 'SaaS Founder',
    quote:
      'The attention to detail — from UI zoom timing to sound design risers — made our product launch promo look like an agency campaign.',
  },
  {
    name: 'Rohan Kapoor',
    role: 'Luxury Real Estate',
    quote:
      'Every property walkthrough feels cinematic now. Speed ramps, drone stabilization, and warm architectural grading boosted our listing leads.',
  },
  {
    name: 'Neha Sharma',
    role: 'Brand Growth Lead',
    quote:
      'Fast communication directly on WhatsApp and zero missed deadlines. Our Reels watch-time jumped immediately in the first month.',
  },
];

export function ProcessProofSection({ contact }: ProcessProofSectionProps) {
  const whatsappHref =
    contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/'
      ? contact.whatsappUrl
      : 'https://wa.me/919381488479';

  return (
    <>
      {/* PROCESS SECTION (CreatorCut "From Raw File to Render.") */}
      <section
        id="process"
        className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 py-14 sm:py-20 scroll-mt-24"
      >
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#10b981] mb-4">
            <span>PROCESS</span>
          </div>
          <h2 className="font-display font-black uppercase text-3xl sm:text-5xl tracking-tight text-[var(--dark)]">
            From Raw File to <span className="text-[#10b981]">Render.</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            A streamlined 4-step workflow from raw clips to ready-to-post 4K edits.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/70 p-6 flex flex-col justify-between gap-6 shadow-sm transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {[1, 2, 3, 4].map((dot) => (
                    <span
                      key={dot}
                      className={`w-2 h-2 rounded-full ${
                        dot <= step.dots
                          ? 'bg-[#10b981]'
                          : 'bg-[var(--border)]'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-display font-black text-xs text-[#10b981]">
                  {step.num}
                </span>
              </div>

              <div>
                <h3 className="font-display font-extrabold text-lg uppercase text-[var(--dark)] mb-2">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--body)]">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-xs uppercase tracking-wider px-7 py-3.5 rounded-full shadow-[0_8px_24px_rgba(249,115,22,0.4)] hover:scale-[1.02] transition-all"
          >
            <MessageCircle className="w-4 h-4 text-black" />
            <span>Book A Quick WhatsApp Call</span>
          </a>
        </div>
      </section>

      {/* NUMBERS THAT SPEAK VOLUMES */}
      <section className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-8 sm:p-12 text-center shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#10b981] mb-3">
            PROVEN TRACK RECORD
          </p>
          <h2 className="font-display font-black uppercase text-2xl sm:text-4xl text-[var(--dark)] mb-10">
            Numbers That Speak Volumes
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {METRICS.map((m) => (
              <div key={m.label} className="space-y-1.5">
                <div className="font-display font-black text-4xl sm:text-5xl text-[var(--dark)] tracking-tight">
                  <span className="text-[#10b981]">{m.value}</span>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[var(--muted)]">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (CreatorCut "Trusted by Creators." 2x2 Grid) */}
      <section className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#10b981] mb-4">
            <span>TESTIMONIALS</span>
          </div>
          <h2 className="font-display font-black uppercase text-3xl sm:text-5xl tracking-tight text-[var(--dark)]">
            Trusted by <span className="text-[#10b981]">Creators.</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            Feedback from creators and brands who rely on clean pacing, sharp motion, and reliable delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/60 p-6 sm:p-7 space-y-4 shadow-sm transition-colors"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#10b981]/15 border border-[#10b981]/40 text-[#10b981] font-display font-black text-sm flex items-center justify-center shrink-0">
                    {t.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <div className="font-display font-extrabold text-sm text-[var(--dark)]">
                      {t.name}
                    </div>
                    <div className="text-[11px] font-medium text-[var(--muted)]">
                      {t.role}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 text-amber-400" aria-label="5 stars">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[var(--body)]">
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
