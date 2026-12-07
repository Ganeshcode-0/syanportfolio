'use client';

import React, { useState, useRef, useCallback, useMemo, useEffect, useId } from 'react';
import { Film, Play, Pause, Volume2, VolumeX, ExternalLink } from 'lucide-react';
import { VideoWork } from '@/types/portfolio';
import { parseVideoUrl, buildYouTubeEmbedUrl } from '@/lib/video-url';
import {
  announceVideoPlay,
  announceVideoPause,
  subscribeToOtherVideoPlay,
} from '@/lib/video-playback-sync';

interface LiveVideoTileProps {
  work: VideoWork;
  isVerticalDefault?: boolean;
  onExpand?: (work: VideoWork) => void;
  compact?: boolean;
}

/**
 * Reusable auto-playing, auto-looping inline video tile:
 * - Plays and pauses right in place (no full-page takeover)
 * - Clean Voice ON / Voice OFF speaker toggle (no reload on mute)
 * - Zero YouTube title, channel, share, or logo clutter
 * - Precision rounded corners with WebKit masking
 */
export function LiveVideoTile({
  work,
  isVerticalDefault = false,
  compact = false,
}: LiveVideoTileProps) {
  const reactId = useId();
  const playerId = `tile-${work.id}-${reactId}`;

  // Work tiles wait paused until clicked; only Hero Showreel autoplays on website open
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [posterError, setPosterError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const parsed = parseVideoUrl(work.videoUrl);
  const isVertical =
    work.aspectRatio === '9:16' || parsed.isVerticalHint || isVerticalDefault;
  const coverImage = !posterError ? (work.posterUrl || parsed.thumbnailUrl || '') : '';
  const mp4Src =
    parsed.type === 'mp4' && parsed.embedUrl && !parsed.embedUrl.includes('#')
      ? `${parsed.embedUrl}#t=0.001`
      : parsed.embedUrl;

  // PostMessage helper for YouTube iframe API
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

  // Stable YouTube embed URL (Never reloads iframe on mute/unmute; stays paused until clicked)
  const youtubeEmbedSrc = useMemo(() => {
    if (!parsed.embedUrl || parsed.type !== 'youtube') return '';
    return buildYouTubeEmbedUrl(parsed.embedUrl, {
      autoplay: false,
      mute: true,
      loop: true,
      controls: false,
      origin: typeof window !== 'undefined' ? window.location.origin : undefined,
    });
  }, [parsed.embedUrl, parsed.type]);

  // Pause this tile immediately whenever ANY other video on the page plays
  useEffect(() => {
    const unsub = subscribeToOtherVideoPlay(playerId, () => {
      setIsPlaying(false);
      if (parsed.type === 'mp4' && videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand('pauseVideo');
      }
    });
    return () => {
      unsub();
      announceVideoPause(playerId);
    };
  }, [playerId, parsed.type, sendYouTubeCommand]);

  // Toggle Play / Pause inline (Playing this tile automatically pauses all other videos)
  const handleTogglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isPlaying) {
      setIsPlaying(false);
      announceVideoPause(playerId);
      if (parsed.type === 'mp4' && videoRef.current) {
        videoRef.current.pause();
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand('pauseVideo');
      }
    } else {
      announceVideoPlay(playerId);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('pause-showcase'));
      }
      setIsPlaying(true);
      if (parsed.type === 'mp4' && videoRef.current) {
        videoRef.current.play().catch(() => {});
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand('playVideo');
      }
    }
  };

  // Toggle Voice ON / Voice OFF ONLY (Strictly sound toggle, never pauses, stops or reloads video)
  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.muted = nextMuted;
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand(nextMuted ? 'mute' : 'unMute');
    }
  };

  if (compact) {
    return (
      <div className="relative w-full h-full bg-black overflow-hidden group/tile select-none">
        {work.posterUrl ? (
          <img
            src={work.posterUrl}
            alt={work.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover/tile:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0c281a] via-[#05140d] to-black">
            <Film className="w-5 h-5 text-[#4ade80]" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

        <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-black/80 border border-[#10b981]/60 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
          <span className="text-[8px] font-bold tracking-wider uppercase text-white">
            {work.aspectRatio}
          </span>
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/tile:opacity-100 transition-opacity">
          <span className="w-8 h-8 rounded-full bg-[#10b981] text-black flex items-center justify-center shadow-lg">
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleTogglePlay}
      className="group cursor-pointer rounded-3xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#10b981]/80 p-3 sm:p-3.5 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-[0_14px_35px_rgba(16,185,129,0.25)] flex flex-col justify-between select-none"
    >
      <div
        style={{
          WebkitMaskImage: '-webkit-radial-gradient(white, black)',
          maskImage: 'radial-gradient(white, black)',
          isolation: 'isolate',
          transform: 'translateZ(0)',
          borderRadius: '1rem',
        }}
        className={`relative w-full rounded-2xl overflow-hidden bg-black ${
          isVertical ? 'aspect-[9/16]' : 'aspect-video'
        }`}
      >
        {parsed.embedUrl && parsed.type === 'mp4' ? (
          <video
            ref={videoRef}
            src={mp4Src}
            poster={work.posterUrl || undefined}
            loop
            muted={isMuted}
            playsInline
            preload="metadata"
            style={{ borderRadius: 'inherit' }}
            className="w-full h-full object-cover transition-transform duration-500 rounded-2xl"
          />
        ) : parsed.type === 'instagram' ? (
          <div className="w-full h-full relative bg-gradient-to-br from-[#120a1a] to-[#072418] flex flex-col items-center justify-center p-4 text-center">
            {work.posterUrl ? (
              <img
                src={work.posterUrl}
                alt={work.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 group-hover:bg-black/20 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 text-white fill-current ml-0.5" />
              </div>
              <span className="text-xs font-black tracking-wider uppercase text-white bg-black/60 px-3 py-1 rounded-full border border-white/20">
                Play Reel
              </span>
            </div>
          </div>
        ) : parsed.embedUrl &&
          (parsed.type === 'youtube' ||
            parsed.type === 'vimeo' ||
            parsed.type === 'gdrive') ? (
          <div
            style={{ borderRadius: 'inherit' }}
            className="relative w-full h-full overflow-hidden pointer-events-none bg-black rounded-2xl"
          >
            <iframe
              ref={iframeRef}
              src={youtubeEmbedSrc}
              title={work.title}
              style={
                isVertical
                  ? {
                      position: 'absolute',
                      top: '-60px',
                      left: '-26px',
                      width: 'calc(100% + 52px)',
                      height: 'calc(100% + 90px)',
                      maxWidth: 'none',
                    }
                  : {
                      position: 'absolute',
                      top: '-55px',
                      left: '-80px',
                      width: 'calc(100% + 160px)',
                      height: 'calc(100% + 90px)',
                      maxWidth: 'none',
                    }
              }
              className="border-0 pointer-events-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        ) : parsed.embedUrl ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
            <ExternalLink className="w-6 h-6 text-[#4ade80] mb-2" />
            <span className="text-xs font-semibold text-white">{work.title}</span>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
            <Film className="w-8 h-8 text-[#10b981] mb-2" />
            <span className="text-xs text-slate-400">
              Add video link in /admin
            </span>
          </div>
        )}

        {/* Sharp Inner Curved Accent Border */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl border border-[#10b981]/25 group-hover:border-[#10b981]/70 transition-colors z-20" />

        {/* TOP RIGHT: Voice ON / Voice OFF Button */}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
          className="absolute top-2.5 right-2.5 z-30 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/85 border border-[#10b981]/50 hover:border-[#10b981] hover:bg-black text-white transition-all shadow-md hover:scale-105"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-300">
                OFF
              </span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#4ade80] animate-pulse" />
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#86efac]">
                ON
              </span>
            </>
          )}
        </button>

        {/* ONLY ONE PLAY BUTTON: Keep paused video frame visible for MP4; show thumbnail/emerald backdrop for embeds */}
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
                alt={work.title}
                onError={() => setPosterError(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
            )}
            {parsed.type !== 'mp4' && coverImage && (
              <div className="absolute inset-0 bg-black/25 pointer-events-none" />
            )}
            <span className="relative z-10 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#10b981] text-black flex items-center justify-center shadow-[0_0_28px_rgba(16,185,129,0.75)] hover:scale-110 transition-transform">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </span>
          </div>
        )}

        {/* Hover Pause Indicator when Playing */}
        {isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20">
            <span className="w-11 h-11 rounded-full bg-black/60 border border-[#10b981]/80 text-[#4ade80] flex items-center justify-center backdrop-blur-sm">
              <Pause className="w-4 h-4" />
            </span>
          </div>
        )}
      </div>

      <div className="pt-3 px-1.5 pb-1 flex items-center justify-between gap-2">
        <h3 className="font-display font-bold text-sm text-[var(--dark)] group-hover:text-[#10b981] transition-colors truncate">
          {work.title}
        </h3>
        <span className="text-[11px] font-semibold text-[var(--muted)] shrink-0">
          {work.aspectRatio}
        </span>
      </div>
    </div>
  );
}
