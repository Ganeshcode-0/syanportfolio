'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sun, Moon, ArrowRight, Menu, X, Lock } from 'lucide-react';

interface NavbarProps {
  monogram: string;
  brandName: string;
}

const NAV_ITEMS = [
  { id: 'home', label: 'HOME', href: '/#home' },
  { id: 'showreel', label: 'SHOWREEL', href: '/#showreel' },
  { id: 'works', label: 'CATEGORIES', href: '/#works' },
  { id: 'head-talking', label: 'HEAD TALKING', href: '/works/head-talking' },
  { id: 'motion-graphics', label: 'MOTION', href: '/works/motion-graphics' },
  { id: 'real-estate', label: 'REAL ESTATE', href: '/works/real-estate' },
  { id: 'saas-animations', label: 'SAAS', href: '/works/saas-animations' },
];

export function Navbar({ monogram, brandName }: NavbarProps) {
  const [isDark, setIsDark] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  return (
    <>
      <header className="fixed top-3 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="glass-nav-pill pointer-events-auto w-full max-w-[1160px] xl:w-[78%] h-[60px] xl:h-[70px] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/#home"
              className="flex items-center gap-2.5 group focus:outline-none"
              aria-label={brandName}
            >
              <div className="relative w-10 h-9 flex items-center justify-center">
                <svg
                  viewBox="0 0 48 36"
                  className="w-10 h-8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M6 6H24L18 18L24 30H6L12 18L6 6Z"
                    fill="var(--dark)"
                    className="transition-colors"
                  />
                  <path
                    d="M25 6H37C41.4183 6 44 8.58172 44 13C44 16.4 41.8 18.8 38.5 19.6L44 30H35L30 20H25V6Z"
                    fill="#10b981"
                  />
                </svg>
                <span className="sr-only">{monogram}</span>
              </div>
              <span className="hidden sm:inline-block font-display font-extrabold text-sm tracking-tight text-[var(--dark)]">
                {monogram}
              </span>
            </Link>

            <div className="hidden xl:block h-7 w-[1px] bg-[var(--border)]" />
          </div>

          <nav className="hidden xl:flex items-center gap-6" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="text-[12px] font-semibold tracking-[0.08em] text-[var(--body)] hover:text-[#10b981] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/admin/login"
              title="Portfolio Management Login"
              aria-label="Portfolio Management Login"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--muted)] hover:text-[#10b981] hover:border-[#10b981]/50 transition-colors"
            >
              <Lock className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark Mode"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--dark)] hover:border-[#10b981]/60 hover:text-[#10b981] transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href="#works"
              className="hidden xl:inline-flex items-center gap-2 hire-gradient-btn text-black font-extrabold text-xs tracking-wider px-5 py-2.5 rounded-full"
            >
              <span>EXPLORE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close Mobile Menu' : 'Toggle Mobile Menu'}
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--dark)] hover:text-[#10b981] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 xl:hidden bg-black/70 backdrop-blur-md flex"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-[82%] max-w-[340px] h-full bg-[#0a0a0f]/95 border-r border-white/15 p-7 pt-24 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-xl font-extrabold tracking-tight text-white hover:text-[#4ade80] transition-colors"
                >
                  {item.label}
                </Link>
              ))}

              <Link
                href="/admin/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-[#4ade80] pt-3 border-t border-white/10"
              >
                <Lock className="w-4 h-4 text-[#10b981]" />
                <span>Portfolio Management Login</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
