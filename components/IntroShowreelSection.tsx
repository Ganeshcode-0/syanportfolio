'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Volume2, VolumeX, Play, Pause, RotateCcw, Film } from 'lucide-react';
import { IntroShowreelConfig } from '@/types/portfolio';
import { parseVideoUrl, buildYouTubeEmbedUrl } from '@/lib/video-url';
import {
  announceVideoPlay,
  announceVideoPause,
  getActiveVideoPlayerId,
  subscribeToOtherVideoPlay,
} from '@/lib/video-playback-sync';

const SHOWREEL_PLAYER_ID = 'intro-showreel';

export function IntroShowreelSection({
  showreel,
  inHero = false,
}: {
  showreel: IntroShowreelConfig;
  inHero?: boolean;
}) {
  const parsed = parseVideoUrl(showreel?.videoUrl || '');
  const [isMuted, setIsMuted] = useState(parsed.type === 'youtube');
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [posterError, setPosterError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const userPausedRef = useRef(false);

  const coverImage = !posterError
    ? showreel?.posterUrl || parsed.thumbnailUrl || ''
    : '';

  // Stable YouTube embed URL (Starts muted so browsers always allow instant autoplay without red play button)
  const youtubeEmbedSrc = useMemo(() => {
    if (!parsed.embedUrl || parsed.type !== 'youtube') return '';
    return buildYouTubeEmbedUrl(parsed.embedUrl, {
      autoplay: true,
      mute: true,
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
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    sendYouTubeCommand('pauseVideo');
    setIsPlaying(false);
    announceVideoPause(SHOWREEL_PLAYER_ID);
  }, [sendYouTubeCommand]);

  // Safe play execution (respects user manual pause and never interrupts another active video)
  const resumePlayback = useCallback(() => {
    if (userPausedRef.current) return;
    const activeId = getActiveVideoPlayerId();
    if (activeId && activeId !== SHOWREEL_PLAYER_ID) return;

    announceVideoPlay(SHOWREEL_PLAYER_ID);
    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand('playVideo');
      setIsPlaying(true);
    }
  }, [parsed.type, sendYouTubeCommand]);

  // Autoplay Showreel immediately when website opens
  useEffect(() => {
    announceVideoPlay(SHOWREEL_PLAYER_ID);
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
    } else if (parsed.type === 'youtube') {
      setIsPlaying(true);
    }
    return () => {
      announceVideoPause(SHOWREEL_PLAYER_ID);
    };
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

      // When scrolled out of main view (e.g. scrolled down to works) -> INSTANT PAUSE
      if (rect.bottom < 100 || rect.top > vh - 100) {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
        sendYouTubeCommand('pauseVideo');
        setIsPlaying(false);
      } else if (!userPausedRef.current && rect.top >= -20 && rect.bottom <= vh + 20) {
        // Returned safely into full viewport (only resume if no other video is currently playing)
        const activeId = getActiveVideoPlayerId();
        if (!activeId || activeId === SHOWREEL_PLAYER_ID) {
          if (parsed.type === 'mp4' && videoRef.current && videoRef.current.paused) {
            announceVideoPlay(SHOWREEL_PLAYER_ID);
            videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
          } else if (parsed.type === 'youtube') {
            announceVideoPlay(SHOWREEL_PLAYER_ID);
            sendYouTubeCommand('playVideo');
            setIsPlaying(true);
          }
        }
      }
    };

    // 2. High-precision IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (!entry.isIntersecting || entry.intersectionRatio < 0.45) {
          // Scrolled out of view -> Pause immediately
          pausePlaybackImmediately();
        } else if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          if (!userPausedRef.current) {
            resumePlayback();
          }
        }
      },
      { threshold: [0, 0.25, 0.45, 0.6, 0.8] }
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

    // Pause immediately on custom 'pause-showcase' event or when ANY other video plays
    const handlePauseEvent = () => {
      pausePlaybackImmediately();
    };
    window.addEventListener('pause-showcase', handlePauseEvent);
    const unsubOtherVideo = subscribeToOtherVideoPlay(SHOWREEL_PLAYER_ID, () => {
      pausePlaybackImmediately();
    });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pause-showcase', handlePauseEvent);
      unsubOtherVideo();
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
      announceVideoPause(SHOWREEL_PLAYER_ID);
      if (parsed.type === 'mp4' && videoRef.current) {
        videoRef.current.pause();
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand('pauseVideo');
      }
    } else {
      announceVideoPlay(SHOWREEL_PLAYER_ID);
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

  // Speaker button: toggle voice on / off ONLY (Never pauses, stops, or reloads video)
  const toggleSpeaker = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!userPausedRef.current && videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
      }
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand(nextMuted ? 'mute' : 'unMute');
      if (!userPausedRef.current) {
        sendYouTubeCommand('playVideo');
      }
    }
  };

  const playerCard = (
      <div
        ref={containerRef}
        id={inHero ? 'showreel' : undefined}
        onClick={() => handleTogglePlay()}
        style={{
          WebkitMaskImage: '-webkit-radial-gradient(white, black)',
          maskImage: 'radial-gradient(white, black)',
          isolation: 'isolate',
          transform: 'translateZ(0)',
          borderRadius: '1.75rem',
        }}
        className={`group cursor-pointer relative w-full aspect-video rounded-[28px] overflow-hidden bg-black border transition-all duration-200 select-none ${
          inHero
            ? 'border-[#10b981]/40 hover:border-[#4ade80] shadow-[0_0_55px_rgba(16,185,129,0.22)]'
            : 'border-[var(--border)] hover:border-[#10b981]/80 shadow-lg hover:shadow-xl'
        }`}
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
          <div
            style={{ borderRadius: 'inherit' }}
            className="relative w-full h-full overflow-hidden rounded-3xl pointer-events-none bg-black"
          >
            <iframe
              ref={iframeRef}
              src={youtubeEmbedSrc}
              title={showreel.title || 'Showcase Reel'}
              style={{
                position: 'absolute',
                top: '-55px',
                left: '-80px',
                width: 'calc(100% + 160px)',
                height: 'calc(100% + 90px)',
                maxWidth: 'none',
              }}
              className="border-0 pointer-events-none rounded-3xl"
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

        {/* ONLY ONE VOICE BUTTON: Top Right Speaker Toggle */}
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

        {/* ONLY ONE PLAY/PAUSE BUTTON: Keep paused video frame visible for MP4; show thumbnail/emerald backdrop for embeds */}
        {!isPlaying && (
          <div
            className={`absolute inset-0 z-20 flex items-center justify-center transition-all ${
              parsed.type === 'mp4'
                ? 'bg-black/30'
                : 'bg-gradient-to-br from-[#082217] via-[#05140d] to-black'
            }`}
          >
            {parsed.type !== 'mp4' && coverImage && (
              <img
                src={coverImage}
                alt={showreel.title || 'Showcase'}
                onError={() => setPosterError(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
            )}
            {parsed.type !== 'mp4' && coverImage && (
              <div className="absolute inset-0 bg-black/25 pointer-events-none" />
            )}
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label="Play video"
              className="relative z-10 w-16 h-16 rounded-full bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.7)] hover:scale-110 transition-transform"
            >
              <Play className="w-7 h-7 fill-current ml-0.5" />
            </button>
          </div>
        )}

        {/* Hover Pause Indicator when Playing */}
        {isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20">
            <span className="w-14 h-14 rounded-full bg-black/60 border border-[#10b981]/80 text-[#4ade80] flex items-center justify-center backdrop-blur-sm">
              <Pause className="w-6 h-6" />
            </span>
          </div>
        )}
      </div>
  );

  if (inHero) return playerCard;

  return (
    <section
      id="showreel"
      className="relative w-full max-w-[760px] mx-auto px-4 sm:px-6 pt-2 pb-10 scroll-mt-24"
    >
      {playerCard}
    </section>
  );
}
