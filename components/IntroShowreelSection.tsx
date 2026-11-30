'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Volume2, VolumeX, Play, Pause, RotateCcw, Film } from 'lucide-react';
import { IntroShowreelConfig } from '@/types/portfolio';
import { parseVideoUrl, buildYouTubeEmbedUrl } from '@/lib/video-url';

export function IntroShowreelSection({
  showreel,
}: {
  showreel: IntroShowreelConfig;
}) {
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const userPausedRef = useRef(false);

  const parsed = parseVideoUrl(showreel?.videoUrl || '');

  // Stable YouTube embed URL (Never changes on mute/unmute so iframe NEVER reloads or turns off)
  const youtubeEmbedSrc = useMemo(() => {
    if (!parsed.embedUrl || parsed.type !== 'youtube') return '';
    return buildYouTubeEmbedUrl(parsed.embedUrl, {
      autoplay: true,
      mute: false,
      loop: true,
      controls: false,
      origin: typeof window !== 'undefined' ? window.location.origin : undefined,
    });
  }, [parsed.embedUrl, parsed.type]);

  // Robust YouTube command dispatcher with fallback signatures
  const sendYouTubeCommand = useCallback((func: string, args: unknown = '') => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          '*'
        );
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func, args: args === '' ? [] : args }),
          '*'
        );
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func }),
          '*'
        );
      } catch {
        // Ignore cross-origin error
      }
    }
  }, []);

  // Instant pause execution with 0ms delay
  const pausePlaybackImmediately = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    sendYouTubeCommand('pauseVideo');
    setIsPlaying(false);
  }, [sendYouTubeCommand]);

  // Safe play execution (respects user manual pause)
  const resumePlayback = useCallback(() => {
    if (userPausedRef.current) return;
    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand('playVideo');
      setIsPlaying(true);
    }
  }, [parsed.type, sendYouTubeCommand]);

  // Autoplay with voice on initial load
  useEffect(() => {
    if (parsed.type === 'mp4') {
      const video = videoRef.current;
      if (!video) return;

      video.muted = false;
      video
        .play()
        .then(() => {
          setIsMuted(false);
          setIsPlaying(true);
        })
        .catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().then(() => setIsPlaying(true)).catch(() => {});
        });
    }
  }, [parsed.type]);

  // Instant scroll-out pause & scroll-in auto resume
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Direct window scroll listener: immediately checks bounding rect on every scroll frame
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;

      // If top is below screen or bottom is above screen (with 30px buffer) -> INSTANT PAUSE
      if (rect.bottom < 30 || rect.top > vh - 30) {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
        sendYouTubeCommand('pauseVideo');
        setIsPlaying(false);
      } else if (!userPausedRef.current && rect.top >= -50 && rect.bottom <= vh + 50) {
        // Returned safely into visible viewport
        if (parsed.type === 'mp4' && videoRef.current && videoRef.current.paused) {
          videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
        } else if (parsed.type === 'youtube') {
          sendYouTubeCommand('playVideo');
          setIsPlaying(true);
        }
      }
    };

    // 2. High-precision IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!entry.isIntersecting || entry.intersectionRatio < 0.2) {
          // Scrolled out of view -> Pause immediately without delay
          pausePlaybackImmediately();
        } else if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          if (!userPausedRef.current) {
            resumePlayback();
          }
        }
      },
      { threshold: [0, 0.15, 0.35, 0.6] }
    );

    observer.observe(container);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    // Pause immediately when tab/app goes into background
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pausePlaybackImmediately();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Pause immediately on custom 'pause-showcase' event (e.g. when category modal opens)
    const handlePauseEvent = () => {
      pausePlaybackImmediately();
    };
    window.addEventListener('pause-showcase', handlePauseEvent);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pause-showcase', handlePauseEvent);
    };
  }, [parsed.type, pausePlaybackImmediately, resumePlayback, sendYouTubeCommand]);

  if (!showreel?.enabled) return null;

  // Middle click toggles play / pause
  const handleTogglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isPlaying) {
      setIsPlaying(false);
      setUserPaused(true);
      userPausedRef.current = true;
      if (parsed.type === 'mp4' && videoRef.current) {
        videoRef.current.pause();
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand('pauseVideo');
      }
    } else {
      setIsPlaying(true);
      setUserPaused(false);
      userPausedRef.current = false;
      if (parsed.type === 'mp4' && videoRef.current) {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand('playVideo');
      }
    }
  };

  // Replay from start
  const handleRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(true);
    setUserPaused(false);
    userPausedRef.current = false;
    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand('seekTo', [0, true]);
      sendYouTubeCommand('playVideo');
    }
  };

  // Speaker button: toggle voice on / off
  const toggleSpeaker = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.muted = nextMuted;
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand(nextMuted ? 'mute' : 'unMute');
    }
  };

  return (
    <section
      id="showreel"
      className="relative w-full max-w-[760px] mx-auto px-4 sm:px-6 pt-2 pb-10 scroll-mt-24"
    >
      {/* Sleek, Proportional 16:9 Showcase Frame with Precision Curved Fit */}
      <div
        ref={containerRef}
        onClick={() => handleTogglePlay()}
        style={{
          WebkitMaskImage: '-webkit-radial-gradient(white, black)',
          maskImage: 'radial-gradient(white, black)',
          isolation: 'isolate',
          transform: 'translateZ(0)',
          borderRadius: '1.5rem',
        }}
        className="group cursor-pointer relative w-full aspect-video rounded-3xl overflow-hidden bg-black border border-[var(--border)] hover:border-[#10b981]/80 shadow-lg hover:shadow-xl transition-all duration-200 select-none"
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
            style={{ borderRadius: 'inherit' }}
            className="w-full h-full object-cover rounded-3xl"
          />
        ) : parsed.embedUrl && parsed.type === 'youtube' ? (
          /* Cropped YouTube iframe wrapper: clips out YouTube title, channel name, and top controls while cleanly fitting 16:9 curve */
          <div
            style={{ borderRadius: 'inherit' }}
            className="relative w-full h-full overflow-hidden rounded-3xl pointer-events-none bg-black"
          >
            {/* Top Guard Strip: Completely covers YouTube channel header, title, and buttons */}
            <div className="pointer-events-none absolute top-0 inset-x-0 h-14 sm:h-16 bg-black z-10" />

            {/* Bottom Guard Strip: Completely covers YouTube watermark / logo */}
            <div className="pointer-events-none absolute bottom-0 inset-x-0 h-10 sm:h-12 bg-black z-10" />

            <iframe
              ref={iframeRef}
              src={youtubeEmbedSrc}
              title={showreel.title || 'Showcase Reel'}
              className="absolute inset-0 w-full h-full scale-[1.35] origin-center border-0 pointer-events-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        ) : parsed.embedUrl && (parsed.type === 'vimeo' || parsed.type === 'gdrive') ? (
          <div
            style={{ borderRadius: 'inherit' }}
            className="relative w-full h-full overflow-hidden rounded-3xl pointer-events-none"
          >
            <iframe
              src={parsed.embedUrl}
              title={showreel.title || 'Showcase Reel'}
              className="w-full h-full border-0"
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

        {/* Sharp Inner Curved Accent Border */}
        <div className="pointer-events-none absolute inset-0 rounded-3xl border border-[#10b981]/30 group-hover:border-[#10b981]/70 transition-colors z-20" />

        {/* TOP RIGHT SIDE: Speaker button to toggle voice on/off */}
        <button
          type="button"
          onClick={toggleSpeaker}
          aria-label={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
          className="absolute top-3.5 right-3.5 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/85 border border-[#10b981]/50 hover:border-[#10b981] hover:bg-black text-white transition-all shadow-xl hover:scale-105"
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

        {/* DEDICATED CONTROL BAR (Play/Pause + Voice ON/OFF) */}
        {parsed.embedUrl && (
          <div className="absolute bottom-3.5 inset-x-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0b0b10]/95 border border-[#10b981]/50 shadow-xl">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-white/10 text-white text-[11px] font-extrabold tracking-wider uppercase transition-colors"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#4ade80]" />
                    <span className="text-[#86efac]">PAUSE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#10b981] fill-current" />
                    <span className="text-white">PLAY</span>
                  </>
                )}
              </button>

              <span className="w-px h-4 bg-white/20" />

              <button
                type="button"
                onClick={toggleSpeaker}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-white/10 text-white text-[11px] font-extrabold tracking-wider uppercase transition-colors"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-400">VOICE OFF</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#4ade80] animate-pulse" />
                    <span className="text-[#86efac]">VOICE ON</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* MIDDLE OF THE VIDEO: Switch On / Play / Replay Controls */}
        {!isPlaying && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50 transition-all">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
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
