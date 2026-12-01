'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Send,
  Instagram,
  MessageCircle,
  X,
  CheckCircle2,
  Loader2,
  Lock,
} from 'lucide-react';
import { Category, ContactSettings } from '@/types/portfolio';

interface ContactSectionProps {
  contact: ContactSettings;
  categories: Category[];
  preselectedCategory?: string;
}

function resolveWhatsAppPhoneDigits(rawUrl?: string): string {
  const clean = (rawUrl || '').trim();
  const waMatch = clean.match(/wa\.me\/(\d{7,15})/i);
  if (waMatch?.[1]) return waMatch[1];
  const phoneMatch = clean.match(/[?&]phone=(\d{7,15})/i);
  if (phoneMatch?.[1]) return phoneMatch[1];
  return '919381488479';
}

function buildWhatsAppInquiryUrl(
  rawUrl: string | undefined,
  details: {
    name: string;
    email: string;
    contactNumber: string;
    category: string;
    message: string;
  }
): string {
  const digits = resolveWhatsAppPhoneDigits(rawUrl);
  const lines = [
    '*New Project Inquiry — SAYN EDITS*',
    `• *Name:* ${details.name.trim()}`,
    `• *Phone / WhatsApp:* ${details.contactNumber.trim() || 'Not provided'}`,
    `• *Email:* ${details.email.trim() || 'Not provided'}`,
    `• *Category:* ${details.category || 'General'}`,
    `• *Project Details:* ${details.message.trim() || 'No extra notes'}`,
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function ContactSection({
  contact,
  categories,
  preselectedCategory,
}: ContactSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [category, setCategory] = useState(
    preselectedCategory || categories[0]?.shortTitle || 'Head Talking'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedCategory) {
      setCategory(preselectedCategory);
    }
  }, [preselectedCategory]);

  useEffect(() => {
    if (modalOpen) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [modalOpen]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setStatusMsg(null);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      contactNumber: contactNumber.trim(),
      category,
      message: message.trim(),
    };

    const waUrl = buildWhatsAppInquiryUrl(contact.whatsappUrl, payload);
    setLastWaUrl(waUrl);

    // Log inquiry in background for /admin backup without blocking WhatsApp redirect
    try {
      fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Non-blocking background log
    }

    // Immediately open WhatsApp cleanly without double-redirecting when tab opens
    const opened = window.open(waUrl, '_blank');
    if (opened) {
      try {
        opened.opener = null;
      } catch {
        // Ignore cross-origin opener restriction
      }
    } else {
      window.location.href = waUrl;
    }

    setStatusMsg({
      type: 'ok',
      text: 'Redirecting your details to WhatsApp! Tap below if it did not open automatically.',
    });
    setName('');
    setEmail('');
    setContactNumber('');
    setMessage('');
    setSubmitting(false);
  }

  return (
    <>
      {/* NANI.EDITZ-Style Floating Bottom Contact Bar */}
      <footer
        id="contact"
        className="relative mt-8 mb-6 sm:fixed sm:bottom-6 sm:mt-0 sm:mb-0 inset-x-0 z-30 px-4 pointer-events-auto sm:pointer-events-none"
      >
        <div className="max-w-fit mx-auto pointer-events-auto">
          <div className="glass-nav-pill px-3 sm:px-4 py-2 flex items-center gap-2 sm:gap-2.5">
            {contact.contactFormEnabled && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#10b981] to-[#22c55e] text-black text-xs font-black shadow-md hover:scale-105 transition-transform"
              >
                <Send className="w-3.5 h-3.5 text-black" />
                <span>Get in Touch</span>
              </button>
            )}

            <a
              href={contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/' ? contact.whatsappUrl : 'https://wa.me/919381488479'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Direct WhatsApp Chat"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-400 hover:text-white text-xs font-bold transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>

            <a
              href={contact.instagramUrl || 'https://www.instagram.com/'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Direct Instagram DM"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-pink-500/20 hover:bg-pink-500/35 border border-pink-400/50 text-pink-400 hover:text-white text-xs font-bold transition-all"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Instagram</span>
            </a>

            <Link
              href="/admin/login"
              aria-label="Admin Login"
              title="Portfolio Management Login"
              className="w-8 h-8 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[#10b981] hover:border-[#10b981]/60 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </footer>

      {/* Contact Inquiry Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-[#111116] border border-white/15 p-6 sm:p-7 shadow-2xl space-y-5 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close contact dialog"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-[#10b981] hover:text-black flex items-center justify-center text-slate-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h2 className="font-display font-black text-xl uppercase">
                Start a Project
              </h2>
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <a
                  href={contact.whatsappUrl && contact.whatsappUrl !== 'https://wa.me/' ? contact.whatsappUrl : 'https://wa.me/919381488479'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={contact.instagramUrl || 'https://www.instagram.com/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-pink-500/20 border border-pink-400/40 text-pink-300 text-xs font-bold hover:bg-pink-500/30"
                >
                  <Instagram className="w-4 h-4" />
                  <span>Instagram DM</span>
                </a>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-[#10b981] text-sm text-white focus:outline-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-[#10b981] text-sm text-white focus:outline-none"
              />
              <input
                type="tel"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="WhatsApp / Phone"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-[#10b981] text-sm text-white focus:outline-none"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-[#10b981] text-sm text-white focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.shortTitle} className="bg-[#111]">
                    {cat.shortTitle}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Project notes or footage link (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-[#10b981] text-sm text-white focus:outline-none"
              />

              {statusMsg && (
                <div
                  className={`flex flex-col gap-2 text-xs px-3 py-2.5 rounded-xl ${
                    statusMsg.type === 'ok'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {statusMsg.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    <span>{statusMsg.text}</span>
                  </div>
                  {statusMsg.type === 'ok' && lastWaUrl && (
                    <a
                      href={lastWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#10b981] text-black font-extrabold text-[11px] uppercase tracking-wider hover:bg-[#059669] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Open WhatsApp Chat</span>
                    </a>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#10b981] to-[#22c55e] text-black text-xs font-black tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-60 shadow-[0_4px_16px_rgba(16,185,129,0.35)] hover:brightness-105 transition-all"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                ) : (
                  <MessageCircle className="w-4 h-4 text-black" />
                )}
                <span>{submitting ? 'Opening WhatsApp...' : 'Send via WhatsApp'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
