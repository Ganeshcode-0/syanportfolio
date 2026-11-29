'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Play, RotateCcw, Film } from 'lucide-react';
import { IntroShowreelConfig } from '@/types/portfolio';
import { parseVideoUrl } from '@/lib/video-url';

export function IntroShowreelSection({
  showreel,
}: {
  showreel: IntroShowreelConfig;
}) {
  // Voice on by default as requested
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const parsed = parseVideoUrl(showreel?.videoUrl || '');

  // Autoplay with voice on initial load, falling back to muted if browser policy blocks unmuted autoplay
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Attempt unmuted voice playback first
    video.muted = false;
    video
      .play()
      .then(() => {
        setIsMuted(false);
        setIsPlaying(true);
      })
      .catch(() => {
        // Browser autoplay restriction: start muted, unmute on first user click/touch
        video.muted = true;
        setIsMuted(true);
        video
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});

        const handleFirstInteraction = () => {
          if (video && !userPaused) {
            video.muted = false;
            setIsMuted(false);
          }
          window.removeEventListener('click', handleFirstInteraction);
          window.removeEventListener('touchstart', handleFirstInteraction);
        };

        window.addEventListener('click', handleFirstInteraction, { once: true });
        window.addEventListener('touchstart', handleFirstInteraction, { once: true });
      });
  }, [userPaused]);

  // IntersectionObserver: auto-pause when scrolled out of view, auto-resume when scrolled in
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!userPaused) {
              video.play().then(() => setIsPlaying(true)).catch(() => {});
            }
          } else {
            video.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [userPaused]);

  if (!showreel?.enabled) return null;

  // Clicking the middle toggles playback (pause / switch on)
  const handleMiddleClick = () => {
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

  // Replay from start if user wants to watch from the beginning
  const handleRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().then(() => {
      setIsPlaying(true);
      setUserPaused(false);
    }).catch(() => {});
  };

  // Speaker button in top right: toggle voice on / off
  const toggleSpeaker = (e: React.MouseEvent) => {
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
        onClick={handleMiddleClick}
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
          /* Cropped YouTube iframe wrapper: clips out YouTube title, channel name, and top controls */
          <div className="relative w-full h-full overflow-hidden pointer-events-none">
            <iframe
              src={
                parsed.type === 'youtube'
                  ? `${parsed.embedUrl}&autoplay=1&mute=${isMuted ? '1' : '0'}&loop=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1`
                  : parsed.embedUrl
              }
              title={showreel.title || 'Showcase Reel'}
              className="w-full h-[124%] -mt-[6.2%] border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center bg-[#071d13]">
            <Film className="w-9 h-9 text-[#10b981]" />
            <span className="text-xs text-slate-300">
              Add your 16:9 Showcase Reel link in /admin
            </span>
          </div>
        )}

        {/* TOP RIGHT SIDE: Speaker button to toggle voice on/off */}
        <button
          type="button"
          onClick={toggleSpeaker}
          aria-label={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
          className="absolute top-3.5 right-3.5 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-[#10b981]/50 hover:border-[#10b981] hover:bg-black/95 text-white transition-all shadow-xl hover:scale-105"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-slate-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Voice OFF
              </span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-[#4ade80] animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#86efac]">
                Voice ON
              </span>
            </>
          )}
        </button>

        {/* MIDDLE OF THE VIDEO: Switch On / Play / Replay Controls */}
        {!isPlaying && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/45 backdrop-blur-[3px] transition-all">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleMiddleClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#10b981] hover:bg-[#059669] text-black font-extrabold text-xs tracking-wider uppercase shadow-[0_0_30px_rgba(16,185,129,0.7)] hover:scale-105 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>SWITCH ON</span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                title="Watch from beginning"
                className="w-10 h-10 rounded-full bg-black/70 border border-white/20 hover:border-[#10b981] text-white flex items-center justify-center hover:scale-105 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <span className="text-[11px] font-medium text-slate-300 mt-2.5">
              Click to resume playback
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
