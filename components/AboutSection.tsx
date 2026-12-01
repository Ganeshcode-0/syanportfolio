'use client';

import React, { useState } from 'react';
import { User, Plus, Minus, MessageCircle, ArrowRight } from 'lucide-react';
import { ContactSettings, ProfileConfig } from '@/types/portfolio';

interface AboutSectionProps {
  profile: ProfileConfig;
  contact: ContactSettings;
}

export function AboutSection({ profile, contact }: AboutSectionProps) {
  const items = profile.aboutItems || [];
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

  const whatsappHref =
    contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/'
      ? contact.whatsappUrl
      : 'https://wa.me/919381488479';

  return (
    <section
      id="about"
      className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 pt-6 pb-28 sm:pb-32 scroll-mt-24"
    >
      {/* Section Header Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div className="glass-nav-pill px-5 py-2.5 inline-flex items-center gap-3 text-xs sm:text-sm font-bold tracking-widest uppercase text-[var(--dark)] self-start">
          <User className="w-4 h-4 text-[#10b981]" />
          <span>ABOUT ME</span>
          <span className="w-5 h-5 rounded-full bg-[#10b981]/20 border border-[#10b981]/40 flex items-center justify-center">
            <ArrowRight className="w-3 h-3 text-[#10b981]" />
          </span>
        </div>

        <span className="text-xs text-[var(--muted)] font-medium">
          Craft, workflow &amp; storytelling philosophy
        </span>
      </div>

      {/* Main 2-Column Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
        {/* Left: Headline, Bio, Quote & CTA */}
        <div className="lg:col-span-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-8 space-y-5 shadow-sm relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10b981]/15 border border-[#10b981]/35 text-[#10b981] text-[10px] font-black tracking-widest uppercase">
              <span>{profile.line1} {profile.line2}</span>
            </div>

            <h2 className="font-display font-black uppercase text-2xl sm:text-3xl leading-[1.12] tracking-tight text-[var(--dark)]">
              {profile.aboutHeadline}
            </h2>

            <p className="text-sm leading-relaxed text-[var(--body)]">
              {profile.bio}
            </p>

            {profile.quote && (
              <div className="rounded-2xl bg-black/5 dark:bg-black/40 border border-[var(--border)] p-4">
                <p className="text-xs font-semibold italic text-[var(--dark)] leading-relaxed">
                  &ldquo;{profile.quote}&rdquo;
                </p>
              </div>
            )}

            <div className="pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#10b981] to-[#22c55e] hover:from-[#059669] hover:to-[#16a34a] text-black font-extrabold text-xs tracking-wider uppercase px-6 py-3.5 rounded-full shadow-[0_8px_24px_rgba(16,185,129,0.35)] transition-all hover:-translate-y-0.5"
              >
                <MessageCircle className="w-4 h-4 text-black" />
                <span>Let&apos;s Work Together</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right: Editable Accordion Items */}
        <div className="lg:col-span-7 space-y-3.5">
          {items.map((item, idx) => {
            const isOpen = openId === item.id;
            const numLabel = item.number || String(idx + 1).padStart(2, '0');
            return (
              <div
                key={item.id}
                data-open={isOpen ? 'true' : 'false'}
                className="about-item-row rounded-2xl bg-[var(--surface)] border border-[var(--border)] transition-all shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 relative z-10"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-display font-black text-xs px-2.5 py-1 rounded-lg bg-[#10b981]/15 border border-[#10b981]/35 text-[#10b981] shrink-0">
                      {numLabel}
                    </span>
                    <h3 className="font-display font-extrabold text-base sm:text-lg text-[var(--dark)] truncate">
                      {item.title}
                    </h3>
                  </div>

                  <span
                    className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-[#10b981] text-black border-[#10b981]'
                        : 'border-[var(--border)] text-[var(--muted)]'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-0.5 relative z-10">
                    <p className="text-sm leading-relaxed text-[var(--body)] pl-11 sm:pl-12">
                      {item.content}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="mt-14 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--muted)]">
        <p className="font-semibold tracking-wide">
          &copy; {new Date().getFullYear()} {profile.footerCopyright || 'SAYN EDITS'}. All rights reserved.
        </p>
        <p className="text-[11px] uppercase tracking-widest">
          {(profile.roles || []).join(' • ')}
        </p>
      </div>
    </section>
  );
}
