'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@ryanedits.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(json.error || 'Invalid credentials.');
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error while signing in.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#f8fafc] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full bg-[#10b981]/20 blur-[120px]"
      />

      <div className="absolute top-6 left-6 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/5 hover:border-[#10b981] text-xs font-bold tracking-wider uppercase text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#4ade80]" />
          <span>Back to Portfolio</span>
        </Link>
      </div>

      <div className="w-full max-w-md relative z-10 rounded-3xl bg-[#111116]/90 backdrop-blur-2xl border border-white/15 p-7 sm:p-9 shadow-[0_24px_60px_rgba(16,185,129,0.25)]">
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-[#10b981]/20 border border-[#10b981]/50 mx-auto flex items-center justify-center mb-4">
            <Lock className="w-6 h-6 text-[#4ade80]" />
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl tracking-tight uppercase">
            PORTFOLIO <span className="text-[#10b981]">ADMIN</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Sign in to replace placeholder videos, update your name, and set WhatsApp & Instagram links.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold tracking-wider uppercase text-slate-300 mb-2"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-[#10b981] text-sm text-white focus:outline-none"
                placeholder="admin@syanedits.com"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold tracking-wider uppercase text-slate-300 mb-2"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-[#10b981] text-sm text-white focus:outline-none"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/15 border border-rose-500/35 px-3.5 py-2.5 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="hire-gradient-btn text-black font-display font-extrabold text-xs tracking-wider uppercase py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 shadow-[0_4px_16px_rgba(16,185,129,0.35)]"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-black" />
            ) : (
              <ArrowRight className="w-4 h-4 text-black" />
            )}
            <span>{loading ? 'SIGNING IN...' : 'UNLOCK DASHBOARD'}</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 text-[11px] text-slate-400 leading-relaxed">
          Default starter login: <code className="text-[#86efac]">admin@syanedits.com</code> /{' '}
          <code className="text-[#86efac]">admin123</code> (change anytime inside Security tab).
        </div>
      </div>
    </div>
  );
}
