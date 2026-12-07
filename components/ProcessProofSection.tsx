'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { ContactSettings, HeroStat, ProfileConfig } from '@/types/portfolio';
import { ScrollReveal3D } from './ScrollReveal3D';

interface ProcessProofSectionProps {
  contact: ContactSettings;
  stats?: HeroStat[];
  profile?: ProfileConfig;
}

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Content received',
    desc: 'Drop your footage in our shared Google Drive, Dropbox, or WhatsApp.',
    dots: 1,
  },
  {
    num: '02',
    title: 'Edit & Flow',
    desc: 'I apply pacing, sound design, and crisp motion graphics.',
    dots: 2,
  },
  {
    num: '03',
    title: 'Revisions',
    desc: 'You get fast revision rounds until every frame hits right.',
    dots: 3,
  },
  {
    num: '04',
    title: 'Delivery & Reuse',
    desc: 'High-resolution 4K files built for retention and ready to go viral.',
    dots: 4,
  },
];

const METRICS = [
  { value: '500+', label: 'Videos Delivered.' },
  { value: '7+', label: 'Years Editing Experience' },
  { value: '99%', label: 'Happy client' },
  { value: '20+', label: 'Clients Worked With' },
];

const CREATOR_STRIP = [
  'AM',
  'MR',
  'RK',
  'NS',
  'VN',
  'KP',
  'AR',
  'DJ',
  'SK',
];

const TESTIMONIALS = [
  {
    name: 'Daniel Brooks',
    quote:
      'Working together has made content production much easier, with clean, well-paced edits always delivered on time.',
  },
  {
    name: 'Maya Rodriguez',
    quote:
      'The attention to detail — from sound to motion graphics — makes every video feel polished and professional.',
  },
  {
    name: 'Sophie Turner',
    quote:
      'The edits strike a great balance between creativity and professionalism while keeping the content refined.',
  },
  {
    name: 'Olivia Bennett',
    quote:
      'I appreciate how the edits balance creativity and consistency while keeping everything clean and high-retention.',
  },
];

export function ProcessProofSection({ contact, stats, profile }: ProcessProofSectionProps) {
  const whatsappHref =
    contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/'
      ? contact.whatsappUrl
      : 'https://wa.me/919381488479';

  const bookCallHref = `${whatsappHref}${whatsappHref.includes('?') ? '&' : '?'}text=${encodeURIComponent(
    'Hi SAYN EDITS! I would like to book a 15-min call.'
  )}`;

  const displayMetrics =
    Array.isArray(stats) && stats.length > 0
      ? stats.slice(0, 4).map((s) => ({ value: s.value, label: s.label }))
      : METRICS;

  const displaySteps =
    profile?.processSteps && profile.processSteps.length > 0
      ? profile.processSteps.map((s, idx) => ({
          num: s.num || String(idx + 1).padStart(2, '0'),
          title: s.title,
          desc: s.desc,
          dots: Math.min(4, idx + 1),
        }))
      : PROCESS_STEPS;

  const displayTestimonials =
    Array.isArray(profile?.testimonials) && profile.testimonials.length > 0
      ? profile.testimonials
      : TESTIMONIALS;

  return (
    <>
      {/* PROCESS SECTION (Exact CreatorCut "From Raw File to Render.") */}
      <section
        id="process"
        className="relative w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-14 sm:py-20 scroll-mt-24"
      >
        <ScrollReveal3D className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--muted)] mb-4">
            Process
          </div>
          <h2 className="font-display font-bold tracking-tight text-3xl sm:text-5xl text-[var(--dark)]">
            {profile?.processHeading || 'From Raw File to Render.'}
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            {profile?.processSubheading ||
              'A showcase of visual styles, pacing, and creative editing across different content formats — from cinematic long-form videos to fast-paced short-form cuts.'}
          </p>
        </ScrollReveal3D>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 perspective-1200">
          {displaySteps.map((step, idx) => (
            <ScrollReveal3D key={step.num} delay={idx * 75} variant="flip-up" className="flex">
              <div className="w-full rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/60 card-3d-hover p-6 flex flex-col justify-between gap-7 transition-colors">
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
                  <span className="font-display font-semibold text-xs text-[var(--muted)]">
                    {step.num}
                  </span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-lg text-[var(--dark)] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
                    {step.desc}
                  </p>
                </div>
              </div>
            </ScrollReveal3D>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-2.5">
          <a
            href={bookCallHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-sm px-7 py-3.5 rounded-full shadow-[0_8px_24px_rgba(249,115,22,0.4)] hover:scale-[1.02] transition-all"
          >
            <MessageCircle className="w-4 h-4 text-black" />
            <span>Book A 15-min Call</span>
          </a>
          <a
            href={bookCallHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#10b981] hover:text-[#4ade80] transition-colors"
          >
            WhatsApp: +91 93814 88479
          </a>
        </div>
      </section>

      {/* CLIENTS WORKED WITH + NUMBERS THAT SPEAK VOLUMES (Minimalist CreatorCut style) */}
      <section className="relative w-full max-w-[1060px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-14">
          <span className="text-xs font-medium text-[var(--muted)] whitespace-nowrap">
            Clients Worked With
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {CREATOR_STRIP.map((code, i) => (
              <div
                key={code}
                className="w-10 h-10 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-xs font-bold text-[var(--muted)] grayscale"
                style={{ opacity: i === 0 || i === CREATOR_STRIP.length - 1 ? 0.45 : 0.9 }}
              >
                {code}
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--dark)] mb-10">
            Numbers That Speak Volumes
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 perspective-1200">
            {displayMetrics.map((m, idx) => (
              <ScrollReveal3D
                key={m.label}
                delay={idx * 65}
                variant="zoom-depth"
                className="space-y-1.5"
              >
                <div className="font-display font-bold text-4xl sm:text-5xl text-[var(--dark)] tracking-tight">
                  {m.value}
                </div>
                <div className="text-xs sm:text-sm text-[var(--muted)]">
                  {m.label}
                </div>
              </ScrollReveal3D>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (Exact CreatorCut 2x2 Grid) */}
      <section className="relative w-full max-w-[1060px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <ScrollReveal3D className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--muted)] mb-4">
            Testimonials
          </div>
          <h2 className="font-display font-bold tracking-tight text-3xl sm:text-5xl text-[var(--dark)]">
            {profile?.testimonialsHeading || 'Trusted by Creators.'}
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            Feedback from creators and brands who rely on consistent, high-quality editing and a smooth creative workflow.
          </p>
        </ScrollReveal3D>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 perspective-1200">
          {displayTestimonials.map((t, idx) => (
            <ScrollReveal3D
              key={t.name}
              delay={idx * 75}
              variant={idx % 2 === 0 ? 'tilt-left' : 'tilt-right'}
            >
              <div className="h-full rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/45 card-3d-hover p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#10b981]/15 border border-[#10b981]/40 text-[#10b981] font-display font-bold text-xs flex items-center justify-center shrink-0">
                    {t.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div className="font-display font-bold text-base text-[var(--dark)]">
                    {t.name}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--muted)]">
                  {t.quote}
                </p>
              </div>
            </ScrollReveal3D>
          ))}
        </div>
      </section>
    </>
  );
}
