'use client';

import React from 'react';
import {
  ContactSettings,
  IntroShowreelConfig,
  ProfileConfig,
} from '@/types/portfolio';
import { IntroShowreelSection } from './IntroShowreelSection';
import { Hero3DStage } from './ScrollReveal3D';
import { CreatorLogoMark } from './CreatorLogoMark';

interface HeroSectionProps {
  profile: ProfileConfig;
  showreel: IntroShowreelConfig;
  contact: ContactSettings;
}

const CREATOR_BADGES = ['AM', 'MR', 'RK'];

export function HeroSection({
  profile,
  showreel,
  contact,
}: HeroSectionProps) {
  const whatsappHref =
    contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/'
      ? contact.whatsappUrl
      : 'https://wa.me/919381488479';

  return (
    <section
      id="home"
      className="relative w-full pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-8 overflow-x-clip creatorcut-emerald-beams"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* LEFT COLUMN (Matches CreatorCut 2-column Hero flow cleanly) */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          {/* Availability Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] mb-5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span className="text-xs font-medium text-[var(--dark)]">
              {profile.heroAvailabilityText || 'Hurry, only 3 spots left.'}
            </span>
          </div>

          {/* Crisp Display Headline (Clean editorial mixed case + SAYN EDITS brand) */}
          <h1 className="font-display font-bold tracking-tight leading-[1.05] text-4xl sm:text-5xl lg:text-[3.6rem] text-[var(--dark)] mb-4">
            {profile.heroHeadlineLine1 || 'Editing That'}{' '}
            <br className="hidden sm:inline" />
            <span className="text-[#10b981]">
              {profile.heroHeadlineAccent || 'Grows Channels.'}
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-sm sm:text-base leading-relaxed text-[var(--muted)] max-w-[500px] mb-7">
            <strong className="text-[var(--dark)] font-semibold">
              {profile.line1} {profile.line2}
            </strong>{' '}
            — {profile.bio}
          </p>

          {/* Primary CTAs: Orange Hire Me / View Work / See Pricing */}
          <div className="flex flex-wrap items-center gap-3 mb-7">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center whitespace-nowrap bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-sm px-6 py-3 rounded-full shadow-[0_6px_22px_rgba(249,115,22,0.45)] transition-all hover:-translate-y-0.5"
            >
              Hire Me
            </a>

            <a
              href="#works"
              className="inline-flex items-center justify-center whitespace-nowrap bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981] text-[var(--dark)] font-semibold text-sm px-6 py-3 rounded-full transition-all hover:-translate-y-0.5"
            >
              View Work
            </a>

            <a
              href="#pricing"
              className="inline-flex items-center justify-center whitespace-nowrap bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981] text-[var(--muted)] hover:text-[var(--dark)] font-semibold text-sm px-5 py-3 rounded-full transition-all hover:-translate-y-0.5"
            >
              See Pricing
            </a>
          </div>

          {/* CreatorCut Social Proof Row */}
          <div className="flex items-center gap-3.5">
            <div className="flex items-center -space-x-2.5">
              {(profile.creatorLogos && profile.creatorLogos.length > 0
                ? profile.creatorLogos.slice(0, 3)
                : CREATOR_BADGES.map((initials, i) => ({
                    id: initials,
                    name: initials,
                    initials,
                    logoUrl: '',
                    iconKey: i === 0 ? 'aperture' : i === 1 ? 'waves' : 'flame',
                  }))
              ).map((creator, idx) => (
                <div
                  key={creator.id}
                  title={creator.name || creator.initials}
                  className={`w-9 h-9 rounded-full border-2 border-[var(--bg)] overflow-hidden flex items-center justify-center text-[11px] font-extrabold text-black ${
                    idx === 0
                      ? 'bg-[#4ade80]'
                      : idx === 1
                        ? 'bg-[#10b981]'
                        : 'bg-[#86efac]'
                  }`}
                >
                  <CreatorLogoMark
                    name={creator.name}
                    initials={creator.initials}
                    logoUrl={creator.logoUrl}
                    iconKey={creator.iconKey}
                    size="sm"
                  />
                </div>
              ))}
              <div className="w-9 h-9 rounded-full border-2 border-[var(--bg)] bg-white text-black flex items-center justify-center text-[11px] font-black shadow-sm">
                {profile.heroClientsBadge || '20+'}
              </div>
            </div>

            <div className="leading-tight">
              <div
                className="text-amber-400 text-xs tracking-wider mb-0.5"
                aria-label="5 out of 5 stars"
              >
                ★★★★★
              </div>
              <div className="text-xs font-medium text-[var(--muted)]">
                {profile.heroClientsLabel || 'Worked with 20+ Creators'}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (CreatorCut Featured Glowing Showcase Player in Emerald Green + 3D Stage) */}
        <div className="lg:col-span-6 w-full perspective-1200">
          <Hero3DStage>
            {showreel?.enabled ? (
              <IntroShowreelSection showreel={showreel} inHero />
            ) : profile.showPhoto && profile.portraitUrl ? (
              <div className="rounded-[28px] overflow-hidden border border-[#10b981]/35 bg-[var(--surface)] shadow-[0_0_50px_rgba(16,185,129,0.2)] flex items-end justify-center max-h-[460px]">
                <img
                  src={profile.portraitUrl}
                  alt={`${profile.line1} ${profile.line2}`}
                  className="max-h-[440px] w-auto object-contain"
                />
              </div>
            ) : null}
          </Hero3DStage>
        </div>
      </div>
    </section>
  );
}
