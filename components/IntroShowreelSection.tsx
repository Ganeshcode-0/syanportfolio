'use client';

import React, { useState } from 'react';
import {
  Film,
  Maximize2,
  RotateCw,
  Volume2,
  VolumeX,
  X,
  ExternalLink,
} from 'lucide-react';
import { IntroShowreelConfig } from '@/types/portfolio';
import { parseVideoUrl } from '@/lib/video-url';
import { VideoEmbed } from './VideoEmbed';

export function IntroShowreelSection({
  showreel,
}: {
  showreel: IntroShowreelConfig;
}) {
  const [isMuted, setIsMuted] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  if (!showreel?.enabled) return null;

  const parsed = parseVideoUrl(showreel.videoUrl);

  return (
    <section
      id="showreel"
      className="relative w-full max-w-[1380px] mx-auto px-4 sm:px-8 pt-6 pb-12 scroll-mt-24"
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="glass-nav-pill px-5 py-2 inline-flex items-center gap-2.5 text-xs font-bold tracking-widest uppercase text-[var(--dark)]">
          <RotateCw
            className="w-3.5 h-3.5 text-[#10b981] animate-spin"
            style={{ animationDuration: '5s' }}
          />
          <span>{showreel.title || 'INTRO SHOWREEL'}</span>
          <span className="px-2 py-0.5 rounded-full bg-[#10b981]/20 text-[#4ade80] text-[10px]">
            16:9
          </span>
        </div>
      </div>

      {/* 16:9 Widescreen Showcase Frame */}
      <div
        onClick={() => setModalOpen(true)}
        className="group cursor-pointer relative w-full aspect-video rounded-[28px] overflow-hidden bg-black border border-[var(--border)] hover:border-[#10b981]/80 shadow-[0_18px_50px_rgba(0,0,0,0.35)] hover:shadow-[0_20px_55px_rgba(16,185,129,0.3)] transition-all duration-300"
      >
        {parsed.embedUrl && parsed.type === 'mp4' ? (
          <video
            src={parsed.embedUrl}
            poster={showreel.posterUrl || undefined}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            className="w-full h-full object-cover"
          />
        ) : parsed.embedUrl &&
          (parsed.type === 'youtube' ||
            parsed.type === 'vimeo' ||
            parsed.type === 'instagram' ||
            parsed.type === 'gdrive') ? (
          <iframe
            src={
              parsed.type === 'youtube'
                ? `${parsed.embedUrl}&autoplay=1&mute=1&loop=1`
                : parsed.embedUrl
            }
            title={showreel.title || 'Intro Showreel'}
            className="w-full h-full border-0 pointer-events-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : parsed.embedUrl ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
            <ExternalLink className="w-8 h-8 text-[#4ade80]" />
            <span className="font-display font-bold text-lg text-white">
              {showreel.title}
            </span>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center">
            <Film className="w-10 h-10 text-[#10b981]" />
            <span className="text-xs text-slate-400">
              Add your 16:9 Intro Showreel link in /admin
            </span>
          </div>
        )}

        {/* Top Left Pill */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[#86efac] text-[10px] sm:text-xs font-bold tracking-wider uppercase">
            {showreel.badge || '16:9 SHOWCASE REEL'}
          </span>
        </div>

        {/* Top Right Mute & Fullscreen Controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {parsed.type === 'mp4' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted((prev) => !prev);
              }}
              aria-label={isMuted ? 'Unmute showreel' : 'Mute showreel'}
              className="w-9 h-9 rounded-full bg-black/70 backdrop-blur-md border border-white/20 hover:bg-[#10b981] text-white flex items-center justify-center transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setModalOpen(true);
            }}
            aria-label="Expand 16:9 showreel"
            className="w-9 h-9 rounded-full bg-black/70 backdrop-blur-md border border-white/20 hover:bg-[#10b981] text-white flex items-center justify-center transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Fullscreen 16:9 Showreel Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-5xl rounded-3xl bg-[#111116] border border-white/15 p-5 sm:p-7 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close showreel modal"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-[#10b981] text-white flex items-center justify-center transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-4 pr-10">
              <span className="text-[11px] font-bold tracking-widest uppercase text-[#4ade80]">
                {showreel.badge || '16:9 SHOWCASE REEL'}
              </span>
              <h2 className="font-display font-black text-2xl text-white uppercase mt-0.5">
                {showreel.title || 'INTRO SHOWREEL'}
              </h2>
            </div>

            <VideoEmbed
              videoUrl={showreel.videoUrl}
              posterUrl={showreel.posterUrl}
              title={showreel.title || 'Intro Showreel'}
              aspectRatio="16:9"
              autoPlay
            />
          </div>
        </div>
      )}
    </section>
  );
}
