'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Minus, Instagram, MessageCircle, Film, Lock } from 'lucide-react';
import { ContactSettings, ProfileConfig } from '@/types/portfolio';
import { ScrollReveal3D } from './ScrollReveal3D';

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

  const instagramHref = contact.instagramUrl || 'https://www.instagram.com/';

  return (
    <>
      {/* ABOUT ME SECTION (Exact CreatorCut 2-column Portrait + Bio, Editable from /admin) */}
      <section
        id="about"
        className="relative w-full max-w-[1100px] mx-auto px-4 sm:px-8 py-14 sm:py-20 scroll-mt-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center perspective-1200">
          {/* Left Portrait Frame */}
          <ScrollReveal3D variant="tilt-left" className="lg:col-span-5">
            <div className="rounded-[28px] bg-[var(--surface)] border border-[var(--border)] card-3d-hover overflow-hidden aspect-[4/4.5] flex items-end justify-center relative shadow-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 35%, rgba(16,185,129,0.22) 0%, transparent 70%)',
                }}
              />
              {profile.showPhoto && profile.portraitUrl ? (
                <img
                  src={profile.portraitUrl}
                  alt={`${profile.line1} ${profile.line2}`}
                  className="relative z-10 w-full h-full object-contain pt-6 select-none"
                />
              ) : (
                <div className="relative z-10 flex flex-col items-center justify-center h-full p-8 text-center">
                  <Film className="w-12 h-12 text-[#10b981] mb-3" />
                  <span className="font-display font-bold text-2xl text-[var(--dark)]">
                    {profile.line1} {profile.line2}
                  </span>
                </div>
              )}
            </div>
          </ScrollReveal3D>

          {/* Right Bio, Editable Accordion Highlights, Socials & Orange CTA */}
          <ScrollReveal3D variant="tilt-right" delay={80} className="lg:col-span-7 space-y-5 text-left">
            <div>
              <h2 className="font-display font-bold tracking-tight text-3xl sm:text-5xl text-[var(--dark)]">
                {profile.aboutSectionTitle || 'About Me'}
              </h2>
              <p className="font-display font-bold text-base sm:text-lg text-[#10b981] mt-1.5">
                {profile.line1} {profile.line2}
              </p>
            </div>

            <p className="text-sm sm:text-base font-medium leading-relaxed text-[var(--dark)]">
              {profile.aboutHeadline}
            </p>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              {profile.aboutBio || profile.bio}
            </p>

            {/* Editable About Items from /admin */}
            {items.length > 0 && (
              <div className="space-y-2.5 pt-1">
                {items.map((item, idx) => {
                  const isOpen = openId === item.id;
                  const numLabel = item.number || String(idx + 1).padStart(2, '0');
                  return (
                    <div
                      key={item.id}
                      data-open={isOpen ? 'true' : 'false'}
                      className="about-item-row rounded-2xl bg-[var(--surface)] border border-[var(--border)] transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 relative z-10"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs font-bold text-[#10b981] shrink-0">
                            {numLabel}
                          </span>
                          <span className="font-display font-semibold text-sm text-[var(--dark)] truncate">
                            {item.title}
                          </span>
                        </div>
                        <span className="text-[var(--muted)] shrink-0">
                          {isOpen ? (
                            <Minus className="w-4 h-4 text-[#10b981]" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-0.5 relative z-10">
                          <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)] pl-7">
                            {item.content}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Social Icons + Orange CTA Pill */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center whitespace-nowrap bg-gradient-to-r from-[#f97316] to-[#fb923c] hover:from-[#ea580c] hover:to-[#f97316] text-black font-extrabold text-xs sm:text-sm px-6 py-3 rounded-full shadow-[0_6px_20px_rgba(249,115,22,0.4)] hover:scale-[1.02] transition-all"
              >
                {profile.aboutCtaLabel || 'Get In Touch'}
              </a>

              <div className="flex items-center gap-2.5">
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981] flex items-center justify-center text-[var(--body)] hover:text-[#10b981] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981] flex items-center justify-center text-[var(--body)] hover:text-[#10b981] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>
          </ScrollReveal3D>
        </div>
      </section>

      {/* CREATORCUT DIAGONAL EMERALD FOOTER BAND */}
      <footer className="relative w-full border-t border-[var(--border)] creatorcut-emerald-beams pt-12 pb-12 px-4 sm:px-8">
        <div className="max-w-[1160px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-[var(--border)]">
            <div className="space-y-2 max-w-sm">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#10b981] text-black flex items-center justify-center">
                  <Film className="w-4 h-4" />
                </span>
                <span className="font-display font-extrabold text-base text-[var(--dark)]">
                  {profile.footerCopyright || 'SAYN EDITS'}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {profile.footerDescription ||
                  'High-retention Head Talking reels, dynamic Motion Graphics, luxury Real Estate tours & SaaS Animations.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-[var(--muted)] font-medium">
              <Link href="/#works" className="hover:text-[#10b981] transition-colors">
                Work
              </Link>
              <Link href="/#services" className="hover:text-[#10b981] transition-colors">
                Services
              </Link>
              <Link href="/#process" className="hover:text-[#10b981] transition-colors">
                Process
              </Link>
              <Link href="/#pricing" className="hover:text-[#10b981] transition-colors">
                Pricing
              </Link>
              <Link href="/#about" className="hover:text-[#10b981] transition-colors">
                About
              </Link>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs hover:text-[#10b981] transition-colors"
                title="Portfolio Management Login"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--muted)]">
            <p>&copy; {new Date().getFullYear()} {profile.footerCopyright || 'SAYN EDITS'}. All rights reserved.</p>
            <p className="uppercase tracking-widest text-[10px]">
              {(profile.roles || []).join(' • ')}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
