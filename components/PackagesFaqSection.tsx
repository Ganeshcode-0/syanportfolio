'use client';

import React, { useState } from 'react';
import { Sparkles, Plus, Minus, MessageCircle } from 'lucide-react';
import { Category, ContactSettings, FaqItem, ProfileConfig } from '@/types/portfolio';
import { ScrollReveal3D } from './ScrollReveal3D';

interface PackagesFaqSectionProps {
  categories: Category[];
  contact: ContactSettings;
}

const FAQS = [
  {
    id: 'faq-turnaround',
    question: 'What is your typical turnaround time?',
    answer:
      'Short-form Head Talking reels and Real Estate vertical tours are usually delivered within 48 hours. Larger Motion Graphics and 16:9 SaaS product launch films typically take 3–5 business days with agreed milestones.',
  },
  {
    id: 'faq-revisions',
    question: 'Do you offer revisions?',
    answer:
      'Yes! Revisions are included across all packages so the final pacing, captions, SFX, and motion timings match your vision completely.',
  },
  {
    id: 'faq-style',
    question: 'Can you match my existing editing style or reference creator?',
    answer:
      'Absolutely. Send over 1–2 reference links when booking on WhatsApp, and we will match or elevate that visual rhythm, typography, and color style for your brand.',
  },
  {
    id: 'faq-start',
    question: 'What do you need from me to start?',
    answer:
      'Just drop your raw footage via Google Drive, Dropbox, or iCloud along with your script/brief notes and any brand fonts/logos. We handle everything from cut to final 4K delivery.',
  },
];

export function PackagesSection({
  categories,
  contact,
}: PackagesFaqSectionProps) {
  const publishedCategories = categories
    .filter((c) => c.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const [selectedCatId, setSelectedCatId] = useState<string>(
    publishedCategories[0]?.id || ''
  );

  const activeCategory =
    publishedCategories.find((c) => c.id === selectedCatId) ||
    publishedCategories[0];

  const baseWa =
    contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/'
      ? contact.whatsappUrl
      : 'https://wa.me/919381488479';

  const buildPackageWa = (pkgName: string) => {
    const sep = baseWa.includes('?') ? '&' : '?';
    return `${baseWa}${sep}text=${encodeURIComponent(
      `Hi SAYN EDITS! I am interested in the ${activeCategory?.shortTitle || ''} — ${pkgName} package.`
    )}`;
  };

  return (
      <section
        id="pricing"
        className="relative w-full max-w-[1100px] mx-auto px-4 sm:px-8 py-14 sm:py-20 scroll-mt-24"
      >
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#10b981] mb-4">
            <span>PACKAGES</span>
          </div>
          <h2 className="font-display font-black uppercase text-3xl sm:text-5xl tracking-tight text-[var(--dark)]">
            Simple <span className="text-[#10b981]">Packages.</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            Choose a category to view editing packages tailored for consistent growth.
          </p>
        </div>

        {/* Category Filter Pills (Orange Active) */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
          {publishedCategories.map((cat) => {
            const active = activeCategory?.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatId(cat.id)}
                className={`px-5 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all border ${
                  active
                    ? 'bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black border-[#f97316] shadow-[0_4px_16px_rgba(249,115,22,0.4)]'
                    : 'bg-[var(--surface)] text-[var(--dark)] border-[#f97316]/35 hover:border-[#f97316] hover:text-[#fb923c]'
                }`}
              >
                {cat.shortTitle}
              </button>
            );
          })}
        </div>

        {activeCategory && activeCategory.packages?.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 perspective-1200">
            {activeCategory.packages.map((pkg, idx) => (
              <ScrollReveal3D
                key={pkg.id}
                delay={idx * 80}
                variant="flip-up"
                className="flex"
              >
                <div
                  className={`w-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 border card-3d-hover transition-all ${
                    pkg.popular
                      ? 'border-[#10b981] shadow-[0_12px_36px_rgba(16,185,129,0.2)]'
                      : 'bg-[var(--surface)] border-[var(--border)]'
                  }`}
                  style={
                    pkg.popular
                      ? { background: 'var(--popular-tint)' }
                      : undefined
                  }
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-widest text-[#10b981]">
                        {pkg.badge}
                      </span>
                      {pkg.popular && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[10px] font-bold text-[var(--dark)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
                          <span>3 spots left</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display font-black text-xl uppercase text-[var(--dark)]">
                        {pkg.name}
                      </h3>
                      <div className="font-display font-black text-2xl sm:text-3xl text-[#10b981] mt-1">
                        {pkg.priceLabel}
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-1">
                        {pkg.subLabel}
                      </p>
                    </div>

                    <ul className="space-y-2.5 pt-3 border-t border-[var(--border)]">
                      {pkg.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--body)]"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#10b981] shrink-0 mt-1" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={buildPackageWa(pkg.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-xs uppercase tracking-wider shadow-[0_6px_18px_rgba(249,115,22,0.35)] hover:scale-[1.02] transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-black" />
                    <span>{pkg.ctaLabel || 'Get Started'}</span>
                  </a>
                </div>
              </ScrollReveal3D>
            ))}
          </div>
        )}
      </section>
  );
}

export function FaqSection({
  faqs,
  profile,
}: {
  faqs?: FaqItem[];
  profile?: ProfileConfig;
}) {
  const faqList = Array.isArray(faqs) && faqs.length > 0 ? faqs : FAQS;
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqList[0]?.id || null);

  return (
      <section
        id="faq"
        className="relative w-full max-w-[960px] mx-auto px-4 sm:px-8 py-12 sm:py-16 scroll-mt-24"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#10b981] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#10b981]" />
            <span>{profile?.faqBadge || 'FAQ'}</span>
          </div>
          <h2 className="font-display font-black uppercase text-3xl sm:text-5xl tracking-tight text-[var(--dark)]">
            {profile?.faqHeading || 'Frequently Asked'}{' '}
            <span className="text-[#10b981]">
              {profile?.faqHeadingAccent || 'Questions.'}
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">
            {profile?.faqSubheading ||
              'Common questions about turnaround time, revisions, and how we work together.'}
          </p>
        </div>

        <div className="space-y-3">
          {faqList.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                data-open={isOpen ? 'true' : 'false'}
                className="about-item-row rounded-2xl bg-[var(--surface)] border border-[var(--border)] transition-all shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 relative z-10"
                >
                  <span className="font-display font-bold text-sm sm:text-base text-[var(--dark)]">
                    {faq.question}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-[#10b981] text-black border-[#10b981]'
                        : 'border-[var(--border)] text-[var(--muted)]'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-0.5 relative z-10">
                    <p className="text-sm leading-relaxed text-[var(--body)]">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
  );
}
