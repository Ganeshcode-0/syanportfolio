'use client';

import React from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { AspectRatio } from '@/types/portfolio';
import { parseVideoUrl } from '@/lib/video-url';

interface VideoEmbedProps {
  videoUrl: string;
  posterUrl?: string;
  title: string;
  aspectRatio: AspectRatio;
  autoPlay?: boolean;
}

export function VideoEmbed({
  videoUrl,
  posterUrl,
  title,
  aspectRatio,
  autoPlay = false,
}: VideoEmbedProps) {
  const parsed = parseVideoUrl(videoUrl);
  const isVertical = aspectRatio === '9:16' || parsed.isVerticalHint;

  return (
    <div
      className={`relative w-full mx-auto overflow-hidden rounded-2xl bg-black border border-[var(--border)] flex items-center justify-center ${
        isVertical ? 'max-w-[330px] aspect-[9/16]' : 'aspect-video'
      }`}
    >
      {!parsed.embedUrl && (
        <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400">
          <Play className="w-8 h-8 text-[#10b981] mb-2" />
          <p className="text-xs">No video link set yet. Add one in /admin.</p>
        </div>
      )}

      {parsed.embedUrl && parsed.type === 'mp4' && (
        <video
          key={parsed.embedUrl}
          src={parsed.embedUrl}
          poster={posterUrl || undefined}
          controls
          playsInline
          loop
          autoPlay={autoPlay}
          muted={autoPlay}
          preload="metadata"
          className="w-full h-full object-cover"
        />
      )}

      {parsed.embedUrl && parsed.type === 'instagram' && (
        <div className="w-full h-full min-h-[480px] sm:min-h-[580px] flex flex-col items-center justify-center relative bg-black">
          <iframe
            key={parsed.embedUrl}
            src={parsed.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            scrolling="no"
            className="w-full h-full min-h-[480px] sm:min-h-[580px] border-0 rounded-2xl"
          />
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-600 via-rose-500 to-amber-500 text-white text-[11px] font-bold shadow-xl hover:scale-105 transition-transform"
          >
            <span>Watch on Instagram</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {parsed.embedUrl &&
        (parsed.type === 'youtube' ||
          parsed.type === 'vimeo' ||
          parsed.type === 'gdrive') && (
          <iframe
            key={parsed.embedUrl}
            src={parsed.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="w-full h-full border-0"
          />
        )}

      {parsed.embedUrl && parsed.type === 'external' && (
        <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-sm font-semibold text-white">{title}</p>
          <a
            href={parsed.embedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#10b981] text-black font-extrabold text-xs"
          >
            <span>Open External Video</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
