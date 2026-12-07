'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sun, Moon, Menu, X, Film, MessageCircle } from 'lucide-react';

interface NavbarProps {
  monogram: string;
  brandName: string;
  whatsappUrl?: string;
}

const NAV_ITEMS = [
  { id: 'works', label: 'Work', href: '/#works' },
  { id: 'services', label: 'Services', href: '/#services' },
  { id: 'categories', label: 'Categories', href: '/#works' },
  { id: 'process', label: 'Process', href: '/#process' },
  { id: 'about', label: 'About', href: '/#about' },
];

export function Navbar({ monogram, brandName, whatsappUrl }: NavbarProps) {
  const [isDark, setIsDark] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const hireHref =
    whatsappUrl && whatsappUrl !== 'https://wa.me/'
      ? whatsappUrl
      : 'https://wa.me/919381488479';

  useEffect(() => {
    const saved = localStorage.getItem('portfolio_theme');
    const html = document.documentElement;
    if (saved === 'light') {
      html.classList.remove('dark');
      setIsDark(false);
    } else {
      html.classList.add('dark');
      setIsDark(true);
    }
  }, []);

  function toggleTheme() {
    const html = document.documentElement;
    const nextDark = !isDark;
    if (nextDark) {
      html.classList.add('dark');
      localStorage.setItem('portfolio_theme', 'dark');
    } else {
      html.classList.remove('dark');
      localStorage.setItem('portfolio_theme', 'light');
    }
    setIsDark(nextDark);
  }

  useEffect(() => {
    if (mobileOpen) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [mobileOpen]);

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="glass-nav-pill pointer-events-auto w-full max-w-[820px] h-[56px] sm:h-[60px] px-3 sm:px-4 flex items-center justify-between gap-3">
          {/* Brand Logo (Emerald icon + SAYN EDITS matching CreatorCut left header) */}
          <Link
            href="/#home"
            className="flex items-center gap-2.5 group focus:outline-none shrink-0 pl-1"
            aria-label={brandName}
          >
            <span className="w-8 h-8 rounded-lg bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.5)]">
              <Film className="w-4 h-4" />
            </span>
            <span className="font-display font-extrabold text-sm tracking-tight text-[var(--dark)]">
              {brandName || 'SAYN EDITS'}
            </span>
            <span className="sr-only">{monogram}</span>
          </Link>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={
                  item.id === 'categories'
                    ? 'text-[12px] font-extrabold bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black px-3.5 py-1 rounded-full shadow-[0_4px_12px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform whitespace-nowrap'
                    : 'text-[13px] font-medium text-[var(--body)] hover:text-[#10b981] transition-colors whitespace-nowrap'
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right CTAs */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark Mode"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[var(--border)] text-[var(--dark)] hover:border-[#10b981]/60 hover:text-[#10b981] transition-colors"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <a
              href={hireHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 hire-gradient-btn text-black font-extrabold text-xs px-4 py-2 rounded-full shadow-[0_4px_16px_rgba(249,115,22,0.45)] hover:scale-105 transition-transform whitespace-nowrap"
            >
              <span>Hire Me</span>
              <MessageCircle className="w-3.5 h-3.5 text-black" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close Mobile Menu' : 'Toggle Mobile Menu'}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--dark)] hover:text-[#10b981] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/85 flex overscroll-contain"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-[82%] max-w-[340px] h-full bg-[#0a0a0f] border-r border-white/15 p-7 pt-24 flex flex-col justify-between shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={
                    item.id === 'categories'
                      ? 'font-display text-xl font-extrabold tracking-tight text-[#fb923c] hover:text-[#f97316] transition-colors'
                      : 'font-display text-xl font-extrabold tracking-tight text-white hover:text-[#4ade80] transition-colors'
                  }
                >
                  {item.label}
                </Link>
              ))}

              <div className="pt-6 border-t border-white/10 mt-2">
                <a
                  href={hireHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black font-extrabold text-xs tracking-wider shadow-[0_6px_20px_rgba(249,115,22,0.4)]"
                >
                  <MessageCircle className="w-4 h-4 text-black" />
                  <span>Hire Me (+91 93814 88479)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
