'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo, useId } from 'react';
import { Play, Pause, Volume2, VolumeX, ExternalLink, Film } from 'lucide-react';
import { AspectRatio } from '@/types/portfolio';
import { parseVideoUrl, buildYouTubeEmbedUrl } from '@/lib/video-url';
import {
  announceVideoPlay,
  announceVideoPause,
  subscribeToOtherVideoPlay,
} from '@/lib/video-playback-sync';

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
  const reactId = useId();
  const playerId = `embed-${reactId}`;
  const parsed = parseVideoUrl(videoUrl);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(parsed.type === 'youtube');
  const [posterError, setPosterError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const isVertical = aspectRatio === '9:16' || parsed.isVerticalHint;
  const coverImage = !posterError ? posterUrl || parsed.thumbnailUrl || '' : '';

  // Stable YouTube embed URL (Never changes on mute/unmute so iframe never blinks or reloads)
  const youtubeEmbedSrc = useMemo(() => {
    if (!parsed.embedUrl || parsed.type !== 'youtube') return '';
    return buildYouTubeEmbedUrl(parsed.embedUrl, {
      autoplay: autoPlay,
      mute: parsed.type === 'youtube',
      loop: true,
      controls: false,
      origin: typeof window !== 'undefined' ? window.location.origin : undefined,
    });
  }, [parsed.embedUrl, parsed.type, autoPlay]);

  // PostMessage helper for YouTube iframe API with exhaustive message formats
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

  // Play handler
  const handlePlay = useCallback(() => {
    announceVideoPlay(playerId);
    setIsPlaying(true);
    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.play().catch(() => {});
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand('playVideo');
    }
  }, [playerId, parsed.type, sendYouTubeCommand]);

  // Pause handler
  const handlePause = useCallback(() => {
    announceVideoPause(playerId);
    setIsPlaying(false);
    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.pause();
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand('pauseVideo');
    }
  }, [playerId, parsed.type, sendYouTubeCommand]);

  // Pause this embed whenever ANY other video plays
  useEffect(() => {
    const unsub = subscribeToOtherVideoPlay(playerId, handlePause);
    return () => {
      unsub();
      announceVideoPause(playerId);
    };
  }, [playerId, handlePause]);

  // Toggle play/pause
  const handleTogglePlay = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (isPlaying) {
        handlePause();
      } else {
        handlePlay();
      }
    },
    [isPlaying, handlePause, handlePlay]
  );

  // Toggle sound (Mute / Unmute ONLY - Never stops or pauses video)
  const handleToggleSound = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsMuted((prev) => {
        const nextMuted = !prev;
        if (parsed.type === 'mp4' && videoRef.current) {
          videoRef.current.muted = nextMuted;
          if (isPlaying && videoRef.current.paused) {
            videoRef.current.play().catch(() => {});
          }
        } else if (parsed.type === 'youtube') {
          sendYouTubeCommand(nextMuted ? 'mute' : 'unMute');
          if (isPlaying) {
            sendYouTubeCommand('playVideo');
          }
        }
        return nextMuted;
      });
    },
    [isPlaying, parsed.type, sendYouTubeCommand]
  );

  // Sync autoplay prop
  useEffect(() => {
    if (autoPlay) {
      handlePlay();
    }
  }, [autoPlay, handlePlay]);

  return (
    <div
      style={{
        WebkitMaskImage: '-webkit-radial-gradient(white, black)',
        maskImage: 'radial-gradient(white, black)',
        isolation: 'isolate',
        transform: 'translateZ(0)',
        borderRadius: '1rem',
      }}
      className={`relative w-full mx-auto overflow-hidden rounded-2xl bg-black border border-[var(--border)] flex items-center justify-center group select-none shadow-2xl ${
        isVertical ? 'max-w-[340px] aspect-[9/16]' : 'aspect-video'
      }`}
    >
      {!parsed.embedUrl && (
        <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400">
          <Film className="w-8 h-8 text-[#10b981] mb-2" />
          <p className="text-xs">No video link set yet. Add one in /admin.</p>
        </div>
      )}

      {/* MP4 Native Player */}
      {parsed.embedUrl && parsed.type === 'mp4' && (
        <video
          ref={videoRef}
          src={parsed.embedUrl}
          poster={posterUrl || undefined}
          playsInline
          loop
          muted={isMuted}
          preload="metadata"
          onClick={handleTogglePlay}
          style={{ borderRadius: 'inherit' }}
          className="w-full h-full object-cover cursor-pointer rounded-2xl"
        />
      )}

      {/* Instagram Embed */}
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

      {/* YouTube Embed: Fits 100% cleanly without cropping */}
      {parsed.embedUrl && parsed.type === 'youtube' && (
        <div
          onClick={handleTogglePlay}
          style={{ borderRadius: 'inherit' }}
          className="relative w-full h-full overflow-hidden cursor-pointer bg-black rounded-2xl"
        >
          <iframe
            ref={iframeRef}
            src={youtubeEmbedSrc}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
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
            className="border-0 pointer-events-none rounded-2xl"
          />
        </div>
      )}

      {/* Vimeo / Google Drive */}
      {parsed.embedUrl && (parsed.type === 'vimeo' || parsed.type === 'gdrive') && (
        <div
          onClick={handleTogglePlay}
          className="relative w-full h-full overflow-hidden cursor-pointer"
        >
          <iframe
            ref={iframeRef}
            src={parsed.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="w-full h-full border-0 pointer-events-none"
          />
        </div>
      )}

      {/* External Link Fallback */}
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

      {/* ONLY ONE TOP-RIGHT SPEAKER BUTTON: Toggles voice on/off */}
      {parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
          className="absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/85 border border-[#10b981]/50 hover:border-[#10b981] hover:bg-black text-white transition-all shadow-xl hover:scale-105"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Voice OFF
              </span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#4ade80] animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#86efac]">
                Voice ON
              </span>
            </>
          )}
        </button>
      )}

      {/* ONLY ONE CENTER PLAY BUTTON: Keep paused video frame visible for MP4; show thumbnail/emerald backdrop for embeds */}
      {!isPlaying && parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <div
          onClick={handlePlay}
          className={`absolute inset-0 z-20 flex items-center justify-center cursor-pointer transition-opacity ${
            parsed.type === 'mp4'
              ? 'bg-black/30'
              : 'bg-gradient-to-br from-[#082217] via-[#05140d] to-black'
          }`}
        >
          {parsed.type !== 'mp4' && coverImage && (
            <img
              src={coverImage}
              alt={title}
              onError={() => setPosterError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          )}
          {parsed.type !== 'mp4' && coverImage && (
            <div className="absolute inset-0 bg-black/25 pointer-events-none" />
          )}
          <button
            type="button"
            aria-label="Play video"
            className="relative z-10 w-16 h-16 rounded-full bg-[#10b981] hover:bg-[#059669] text-black flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.7)] hover:scale-110 transition-transform"
          >
            <Play className="w-7 h-7 fill-current ml-1" />
          </button>
        </div>
      )}

      {/* Hover Pause Indicator when playing */}
      {isPlaying && parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <div
          onClick={handlePause}
          className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20"
        >
          <span className="w-12 h-12 rounded-full bg-black/60 border border-[#10b981]/80 text-[#4ade80] flex items-center justify-center backdrop-blur-sm">
            <Pause className="w-5 h-5" />
          </span>
        </div>
      )}
    </div>
  );
}
