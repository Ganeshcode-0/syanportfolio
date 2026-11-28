'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Play, Film } from 'lucide-react';
import { IntroShowreelConfig } from '@/types/portfolio';
import { parseVideoUrl } from '@/lib/video-url';

export function IntroShowreelSection({
  showreel,
}: {
  showreel: IntroShowreelConfig;
}) {
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const parsed = parseVideoUrl(showreel?.videoUrl || '');

  // IntersectionObserver: auto-play when in view, auto-pause when scrolled out of view
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Only resume if the user didn't explicitly pause it
            if (!userPaused) {
              video.play().then(() => setIsPlaying(true)).catch(() => {});
            }
          } else {
            video.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [userPaused]);

  if (!showreel?.enabled) return null;

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => {
        setIsPlaying(true);
        setUserPaused(false);
      }).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
      setUserPaused(true);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (video) {
      video.muted = nextMuted;
    }
  };

  return (
    <section
      id="showreel"
      className="relative w-full max-w-[860px] mx-auto px-4 sm:px-6 pt-2 pb-10 scroll-mt-24"
    >
      {/* Sleek, Proportional 16:9 Showcase Frame */}
      <div
        ref={containerRef}
        onClick={togglePlay}
        className="group cursor-pointer relative w-full aspect-video rounded-3xl overflow-hidden bg-black border border-[var(--border)] hover:border-[#10b981]/80 shadow-[0_16px_45px_rgba(0,0,0,0.35)] hover:shadow-[0_20px_50px_rgba(16,185,129,0.25)] transition-all duration-300 select-none"
      >
        {parsed.embedUrl && parsed.type === 'mp4' ? (
          <video
            ref={videoRef}
            src={parsed.embedUrl}
            poster={showreel.posterUrl || undefined}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="metadata"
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
                ? `${parsed.embedUrl}&autoplay=1&mute=1&loop=1&controls=0&modestbranding=1&rel=0`
                : parsed.embedUrl
            }
            title={showreel.title || 'Showcase Reel'}
            className="w-full h-full border-0 pointer-events-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center bg-[#071d13]">
            <Film className="w-9 h-9 text-[#10b981]" />
            <span className="text-xs text-slate-300">
              Add your 16:9 Showcase Reel link in /admin
            </span>
          </div>
        )}

        {/* Center Play/Pause Feedback (Only visible when paused) */}
        {!isPlaying && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/35 backdrop-blur-[2px] transition-opacity duration-200">
            <div className="w-16 h-16 rounded-full bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.7)] group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 fill-current ml-1" />
            </div>
          </div>
        )}

        {/* Clean Speaker (Mute/Unmute) Button ONLY */}
        {parsed.type === 'mp4' && (
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="absolute bottom-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-black/75 backdrop-blur-md border border-white/20 hover:border-[#10b981] hover:bg-[#10b981] text-white hover:text-black flex items-center justify-center transition-all shadow-lg hover:scale-105"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
    </section>
  );
}
