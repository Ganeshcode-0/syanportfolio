'use client';

import React, { useState } from 'react';
import {
  Film,
  Maximize2,
  RotateCw,
  Volume2,
  VolumeX,
  ExternalLink,
  Play,
} from 'lucide-react';
import { VideoWork } from '@/types/portfolio';
import { parseVideoUrl } from '@/lib/video-url';

interface LiveVideoTileProps {
  work: VideoWork;
  isVerticalDefault?: boolean;
  onExpand?: (work: VideoWork) => void;
  compact?: boolean;
}

/**
 * Reusable auto-playing, auto-looping video tile used in:
 * - Hero mini live-preview thumbnails (compact=true)
 * - In-place Category Video Showcase modal
 * - /works/[slug] category pages
 */
export function LiveVideoTile({
  work,
  isVerticalDefault = false,
  onExpand,
  compact = false,
}: LiveVideoTileProps) {
  const [isMuted, setIsMuted] = useState(true);
  const parsed = parseVideoUrl(work.videoUrl);
  const isVertical =
    work.aspectRatio === '9:16' || parsed.isVerticalHint || isVerticalDefault;

  if (compact) {
    return (
      <div className="relative w-full h-full bg-black overflow-hidden">
        {parsed.embedUrl && parsed.type === 'mp4' ? (
          <video
            src={parsed.embedUrl}
            poster={work.posterUrl || undefined}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : parsed.embedUrl && parsed.type === 'youtube' ? (
          <iframe
            src={`${parsed.embedUrl}&autoplay=1&mute=1&loop=1&controls=0`}
            title={work.title}
            className="w-full h-full border-0 pointer-events-none scale-125"
            allow="accelerometer; autoplay; encrypted-media"
          />
        ) : work.posterUrl ? (
          <img
            src={work.posterUrl}
            alt={work.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#151024]">
            <Film className="w-5 h-5 text-[#a78bfa]" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />

        <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-black/75 border border-[#7c3aed]/60 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#a855f7] animate-pulse" />
          <span className="text-[8px] font-bold tracking-wider uppercase text-white">
            PLAY
          </span>
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="w-8 h-8 rounded-full bg-[#7c3aed]/90 text-white flex items-center justify-center shadow-lg">
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onExpand?.(work)}
      className="group cursor-pointer rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#7c3aed]/80 p-3 sm:p-3.5 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-[0_14px_35px_rgba(124,58,237,0.2)] flex flex-col justify-between"
    >
      <div
        className={`relative w-full rounded-2xl overflow-hidden bg-black ${
          isVertical ? 'aspect-[9/16]' : 'aspect-video'
        }`}
      >
        {parsed.embedUrl && parsed.type === 'mp4' ? (
          <video
            src={parsed.embedUrl}
            poster={work.posterUrl || undefined}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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
            title={work.title}
            className="w-full h-full border-0 pointer-events-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : parsed.embedUrl ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
            <ExternalLink className="w-6 h-6 text-[#a78bfa] mb-2" />
            <span className="text-xs font-semibold text-white">{work.title}</span>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
            <Film className="w-8 h-8 text-[#7c3aed] mb-2" />
            <span className="text-xs text-slate-400">
              Add video link in /admin
            </span>
          </div>
        )}

        {/* Top Left: Loop + Sample Badge */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[#c4b5fd] text-[10px] font-bold flex items-center gap-1">
            <RotateCw
              className="w-2.5 h-2.5 animate-spin"
              style={{ animationDuration: '4s' }}
            />
            <span>Loop</span>
          </span>
          {work.isPlaceholder && (
            <span className="px-2 py-1 rounded-full bg-[#7c3aed]/85 text-white text-[10px] font-bold uppercase">
              Sample
            </span>
          )}
        </div>

        {/* Top Right: Sound & Expand Controls */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          {parsed.type === 'mp4' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted((prev) => !prev);
              }}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-md border border-white/20 hover:bg-[#7c3aed] text-white flex items-center justify-center transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          {onExpand && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExpand(work);
              }}
              aria-label="Expand video"
              className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-md border border-white/20 hover:bg-[#7c3aed] text-white flex items-center justify-center transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="pt-3 px-1.5 pb-1 flex items-center justify-between gap-2">
        <h3 className="font-display font-bold text-sm text-[var(--dark)] group-hover:text-[#7c3aed] transition-colors truncate">
          {work.title}
        </h3>
        <span className="text-[11px] font-semibold text-[var(--muted)] shrink-0">
          {work.aspectRatio}
        </span>
      </div>
    </div>
  );
}
