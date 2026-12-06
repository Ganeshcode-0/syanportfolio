'use client';

import React from 'react';
import {
  ArrowRight,
  Film,
  Sparkles,
  Clock,
  Layers,
  Play,
  MessageCircle,
} from 'lucide-react';
import {
  Category,
  ContactSettings,
  HeroStat,
  ProfileConfig,
  VideoWork,
} from '@/types/portfolio';
import { CategoryBadgeGraphic } from './CategoryBadgeGraphic';
import { LiveVideoTile } from './LiveVideoTile';

interface HeroSectionProps {
  profile: ProfileConfig;
  categories: Category[];
  works: VideoWork[];
  contact: ContactSettings;
  onOpenCategory: (categoryId: string) => void;
}

function StatIcon({ icon }: { icon: HeroStat['icon'] }) {
  const cls = 'w-4 h-4 text-[#10b981]';
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={cls} />;
    case 'clock':
      return <Clock className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    default:
      return <Film className={cls} />;
  }
}

export function HeroSection({
  profile,
  categories,
  works,
  contact,
  onOpenCategory,
}: HeroSectionProps) {
  const activeCategories = categories
    .filter((c) => c.published)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, 4);
  const roleString = profile.roles.join('   •   ');

  return (
    <section
      id="home"
      className="relative pt-20 xl:pt-[86px] pb-16 xl:pb-20 px-4 sm:px-8 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 68%)',
        }}
      />

      {/* DESKTOP HERO (>= 1280px) */}
      <div className="hidden xl:grid max-w-[1380px] mx-auto grid-cols-[380px_1fr_405px] items-center gap-5 relative min-h-[580px]">
        {/* Animated Green SVG Bezier Connector Overlay (Ultra Lightweight for 120fps Scroll) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1380 580"
          className="pointer-events-none absolute inset-0 w-full h-full z-10"
          style={{ transform: 'translateZ(0)' }}
          fill="none"
          preserveAspectRatio="none"
        >
          {[
            { d: 'M 730 165 C 820 120, 895 82, 975 76', ex: 975, ey: 76 },
            { d: 'M 760 245 C 835 230, 900 220, 975 218', ex: 975, ey: 218 },
            { d: 'M 765 335 C 845 348, 905 358, 975 362', ex: 975, ey: 362 },
            { d: 'M 740 420 C 825 468, 895 496, 975 506', ex: 975, ey: 506 },
          ].slice(0, activeCategories.length).map((curve, idx) => (
            <g key={idx}>
              <path
                d={curve.d}
                stroke="#10b981"
                strokeOpacity="0.3"
                strokeWidth="4"
              />
              <path
                d={curve.d}
                stroke="#4ade80"
                strokeWidth="2"
                strokeDasharray="6 8"
                className="svg-connector-path"
              />
              <circle
                cx={curve.ex}
                cy={curve.ey}
                r="4.5"
                fill="#06060a"
                stroke="#4ade80"
                strokeWidth="2.5"
              />
            </g>
          ))}
        </svg>

        {/* LEFT COLUMN */}
        <div className="relative z-20 flex flex-col">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] self-start mb-3 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span className="text-[11px] font-bold tracking-wide text-[var(--dark)]">
              Hurry, only 3 spots left.
            </span>
          </div>

          <p className="text-sm font-medium text-[var(--body)] mb-1">
            {profile.greeting} <span className="animate-wave">👋</span>
          </p>

          <h1 className="font-display font-black uppercase leading-[0.94] tracking-[-3px] text-[3.85rem]">
            <span className="block text-[var(--dark)]">{profile.line1}</span>
            <span className="block text-[#10b981]">{profile.line2}</span>
          </h1>

          <div className="w-14 h-1 bg-[#10b981] rounded-full my-3.5" />

          <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-[var(--dark)] mb-2.5">
            {profile.roles.map((role, idx) => (
              <React.Fragment key={role}>
                <span>{role}</span>
                {idx < profile.roles.length - 1 && (
                  <span className="mx-2 text-[#10b981]">•</span>
                )}
              </React.Fragment>
            ))}
          </p>

          <p className="text-[13px] leading-relaxed text-[var(--body)] max-w-[345px] mb-5">
            {profile.bio}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <a
              href={contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/' ? contact.whatsappUrl : 'https://wa.me/919381488479'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-xs tracking-wider px-4 py-2.5 rounded-full shadow-[0_8px_24px_rgba(249,115,22,0.45)] transition-all hover:-translate-y-0.5"
            >
              <span>HIRE ME</span>
              <span className="w-5 h-5 rounded-full bg-black/20 flex items-center justify-center shrink-0">
                <MessageCircle className="w-3 h-3 text-black" />
              </span>
            </a>

            <a
              href="#works"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-[var(--border)] hover:border-[#10b981] bg-[var(--surface)] text-[var(--dark)] font-bold text-xs tracking-wider px-4 py-2.5 rounded-full transition-all hover:-translate-y-0.5"
            >
              <span>VIEW WORK</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
            </a>

            <a
              href="#pricing"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-[var(--border)] hover:border-[#10b981] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--dark)] font-bold text-xs tracking-wider px-4 py-2.5 rounded-full transition-all hover:-translate-y-0.5"
            >
              <span>PACKAGES</span>
            </a>
          </div>

          <div className="flex items-center gap-2.5 mb-3.5 text-xs text-[var(--muted)] font-semibold">
            <span className="text-amber-400 tracking-tighter" aria-label="5 out of 5 stars">★★★★★</span>
            <span>Worked with 60+ Creators &amp; Brands</span>
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 mb-4 max-w-[325px] shadow-sm">
            <div className="text-[#10b981] font-display font-black text-xl leading-none mb-1.5">
              “
            </div>
            <p className="text-xs font-semibold leading-snug text-[var(--dark)]">
              {profile.quote}
            </p>
            <div className="w-9 h-[3px] bg-[#10b981] rounded-full mt-2.5" />
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-3.5 w-[500px] shadow-md grid grid-cols-4 gap-3 relative z-30">
            {profile.stats.slice(0, 4).map((st, idx) => (
              <div
                key={st.id}
                className={`flex items-start gap-2 ${
                  idx > 0 ? 'pl-2.5 border-l border-[var(--border)]' : ''
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-[#10b981]/15 flex items-center justify-center shrink-0 mt-0.5">
                  <StatIcon icon={st.icon} />
                </div>
                <div>
                  <div className="font-display font-extrabold text-base leading-none text-[var(--dark)]">
                    {st.value}
                  </div>
                  <div className="text-[10px] leading-tight text-[var(--muted)] mt-1">
                    {st.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CENTER COLUMN — Cutout Portrait */}
        <div className="relative z-10 flex items-end justify-center h-[565px]">
          {profile.showPhoto && profile.portraitUrl ? (
            <div className="relative w-full max-w-[460px] h-full flex items-end justify-center">
              <div
                aria-hidden="true"
                className="absolute bottom-20 w-[340px] h-[340px] rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(16,185,129,0.22) 0%, transparent 70%)',
                }}
              />
              <picture className="relative z-10 max-h-[550px] flex items-end justify-center">
                <source srcSet="/images/portrait.webp" type="image/webp" />
                <img
                  src={profile.portraitUrl}
                  alt={`${profile.line1} ${profile.line2}`}
                  loading="eager"
                  decoding="async"
                  width={460}
                  height={550}
                  className="max-h-[550px] w-auto object-contain select-none"
                />
              </picture>
            </div>
          ) : (
            <div className="w-[340px] h-[440px] rounded-3xl bg-[var(--surface)] border border-[var(--border)] flex flex-col items-center justify-center p-8 text-center">
              <Play className="w-12 h-12 text-[#10b981] mb-4" />
              <p className="font-display font-black text-2xl text-[var(--dark)]">
                {profile.line1} {profile.line2}
              </p>
              <p className="text-xs text-[var(--muted)] mt-2">{roleString}</p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN — 4 Hero Cards with Live Auto-Playing Video Previews & Click-to-Open */}
        <div className="relative z-20 flex flex-col gap-3.5 justify-center">
          {activeCategories.map((cat, idx) => {
            const catWorks = works
              .filter((w) => w.published && w.categoryId === cat.id)
              .sort((a, b) => a.displayOrder - b.displayOrder);
            const leadWork = catWorks[0];

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenCategory(cat.id)}
                className="group text-left rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/80 p-3.5 flex items-center justify-between gap-3.5 transition-all duration-200 hover:-translate-x-1 shadow-sm hover:shadow-md"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-display text-xs font-bold text-[#10b981]">
                      0{idx + 1}
                    </span>
                    <span className="text-[10px] font-semibold text-[var(--muted)]">
                      • {catWorks.length}{' '}
                      {catWorks.length === 1 ? 'Video' : 'Videos'}
                    </span>
                  </div>
                  <h2 className="font-display font-extrabold text-[15px] tracking-wide uppercase text-[var(--dark)] group-hover:text-[#10b981] transition-colors">
                    {cat.name}
                  </h2>
                  <p className="text-[11px] text-[var(--muted)] leading-snug mt-0.5 line-clamp-2">
                    {cat.tagline}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#4ade80] mt-1.5">
                    <span>Click to watch</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform text-[#4ade80]" />
                  </span>
                </div>

                {/* Live Auto-Playing Video Thumbnail Box */}
                <div className="w-[122px] h-[82px] shrink-0 rounded-xl overflow-hidden border border-[#10b981]/45 group-hover:border-[#4ade80] shadow-sm">
                  {leadWork ? (
                    <LiveVideoTile work={leadWork} compact />
                  ) : (
                    <CategoryBadgeGraphic iconKey={cat.iconKey} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MOBILE / TABLET HERO (< 1280px) */}
      <div className="xl:hidden max-w-xl mx-auto flex flex-col items-center text-center pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] mb-2.5 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
          <span className="text-[11px] font-bold tracking-wide text-[var(--dark)]">
            Hurry, only 3 spots left.
          </span>
        </div>

        <p className="text-sm font-medium text-[var(--body)] mb-2">
          {profile.greeting} <span className="animate-wave">👋</span>
        </p>

        <div className="relative w-full max-w-[360px] h-[390px] sm:h-[430px] flex items-end justify-center">
          <div className="absolute top-2 left-0 right-0 z-0 pointer-events-none select-none">
            <div className="font-display font-black uppercase text-[2.85rem] sm:text-[3.5rem] leading-[0.9] tracking-[-2px]">
              <span className="text-[var(--dark)]">{profile.line1} </span>
              <span className="text-[#10b981]">{profile.line2}</span>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="absolute bottom-10 w-[280px] h-[280px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(16,185,129,0.22) 0%, transparent 70%)',
            }}
          />

          {profile.showPhoto && profile.portraitUrl && (
            <picture className="relative z-10 max-h-[370px] sm:max-h-[405px] flex items-end justify-center">
              <source srcSet="/images/portrait.webp" type="image/webp" />
              <img
                src={profile.portraitUrl}
                alt={`${profile.line1} ${profile.line2}`}
                loading="eager"
                decoding="async"
                width={360}
                height={405}
                className="max-h-[370px] sm:max-h-[405px] w-auto object-contain select-none"
              />
            </picture>
          )}

          <div className="absolute top-2 left-0 right-0 z-20 pointer-events-none select-none">
            <div className="font-display font-black uppercase text-[2.85rem] sm:text-[3.5rem] leading-[0.9] tracking-[-2px] stroke-title-hero opacity-85">
              {profile.line1} {profile.line2}
            </div>
          </div>
        </div>

        <div className="w-full bg-[var(--inverted-bg)] text-[var(--inverted-text)] py-2.5 px-4 overflow-hidden mb-5 rounded-xl">
          <div className="marquee-track flex items-center gap-6 font-display font-extrabold text-xs tracking-[0.14em] uppercase">
            {[...profile.roles, ...profile.roles, ...profile.roles].map((role, i) => (
              <React.Fragment key={i}>
                <span>{role}</span>
                <span className="text-[#10b981]">❋</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="w-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5 text-left">
          {profile.stats.slice(0, 4).map((st) => (
            <div key={st.id}>
              <div className="font-display font-extrabold text-lg text-[var(--dark)]">
                {st.value}
              </div>
              <div className="text-[11px] text-[var(--muted)] leading-tight">
                {st.label}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
          <a
            href={contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/' ? contact.whatsappUrl : 'https://wa.me/919381488479'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black font-extrabold text-xs tracking-wider px-6 py-3.5 rounded-full shadow-[0_8px_24px_rgba(249,115,22,0.45)]"
          >
            <span>HIRE ME</span>
            <MessageCircle className="w-3.5 h-3.5 text-black" />
          </a>

          <a
            href="#works"
            className="inline-flex items-center gap-2 border border-[var(--border)] hover:border-[#10b981] bg-[var(--surface)] text-[var(--dark)] font-bold text-xs tracking-wider px-6 py-3.5 rounded-full"
          >
            <span>VIEW WORK</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#10b981]" />
          </a>
        </div>
      </div>
    </section>
  );
}
