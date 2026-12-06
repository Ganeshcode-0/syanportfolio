'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sun, Moon, ArrowRight, Menu, X, Lock, MessageCircle } from 'lucide-react';

interface NavbarProps {
  monogram: string;
  brandName: string;
}

const NAV_ITEMS = [
  { id: 'home', label: 'HOME', href: '/#home' },
  { id: 'services', label: 'SERVICES', href: '/#services' },
  { id: 'works', label: 'CATEGORIES', href: '/#works' },
  { id: 'process', label: 'PROCESS', href: '/#process' },
  { id: 'about', label: 'ABOUT', href: '/#about' },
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
                className={
                  item.id === 'works'
                    ? 'text-[11px] font-extrabold tracking-[0.08em] bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black px-4 py-1.5 rounded-full shadow-[0_4px_14px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform whitespace-nowrap'
                    : 'text-[12px] font-semibold tracking-[0.08em] text-[var(--body)] hover:text-[#10b981] transition-colors whitespace-nowrap'
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark Mode"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--dark)] hover:border-[#10b981]/60 hover:text-[#10b981] transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href="https://wa.me/919381488479"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 hire-gradient-btn text-black font-extrabold text-xs tracking-wider px-5 py-2.5 rounded-full shadow-[0_4px_16px_rgba(249,115,22,0.45)] hover:scale-105 transition-transform"
            >
              <span>HIRE ME</span>
              <MessageCircle className="w-3.5 h-3.5 text-black" />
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
          className="fixed inset-0 z-50 xl:hidden bg-black/85 flex overscroll-contain"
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
                    item.id === 'works'
                      ? 'font-display text-xl font-extrabold tracking-tight text-[#fb923c] hover:text-[#f97316] transition-colors'
                      : 'font-display text-xl font-extrabold tracking-tight text-white hover:text-[#4ade80] transition-colors'
                  }
                >
                  {item.label}
                </Link>
              ))}

              <div className="pt-6 border-t border-white/10 mt-2">
                <a
                  href="https://wa.me/919381488479"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] text-black font-extrabold text-xs tracking-wider shadow-[0_6px_20px_rgba(249,115,22,0.4)]"
                >
                  <MessageCircle className="w-4 h-4 text-black" />
                  <span>HIRE ME (+91 93814 88479)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
