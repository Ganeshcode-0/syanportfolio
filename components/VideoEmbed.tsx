'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, ExternalLink, Film } from 'lucide-react';
import { AspectRatio } from '@/types/portfolio';
import { parseVideoUrl, buildYouTubeEmbedUrl } from '@/lib/video-url';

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
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(false);
  const [origin, setOrigin] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const parsed = parseVideoUrl(videoUrl);
  const isVertical = aspectRatio === '9:16' || parsed.isVerticalHint;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  // PostMessage helper for YouTube iframe API
  const sendYouTubeCommand = useCallback((func: string, args: unknown[] = []) => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func: func,
          args: args,
        }),
        '*'
      );
    }
  }, []);

  // Play handler
  const handlePlay = useCallback(() => {
    setIsPlaying(true);
    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.play().catch(() => {});
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand('playVideo');
    }
  }, [parsed.type, sendYouTubeCommand]);

  // Pause handler
  const handlePause = useCallback(() => {
    setIsPlaying(false);
    if (parsed.type === 'mp4' && videoRef.current) {
      videoRef.current.pause();
    } else if (parsed.type === 'youtube') {
      sendYouTubeCommand('pauseVideo');
    }
  }, [parsed.type, sendYouTubeCommand]);

  // Toggle play/pause
  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      handlePause();
    } else {
      handlePlay();
    }
  }, [isPlaying, handlePause, handlePlay]);

  // Toggle sound (Mute / Unmute)
  const handleToggleSound = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (parsed.type === 'mp4' && videoRef.current) {
        videoRef.current.muted = nextMuted;
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand(nextMuted ? 'mute' : 'unMute');
      }
      return nextMuted;
    });
  }, [parsed.type, sendYouTubeCommand]);

  // Sync autoplay prop
  useEffect(() => {
    if (autoPlay) {
      handlePlay();
    }
  }, [autoPlay, handlePlay]);

  return (
    <div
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
          className="w-full h-full object-cover cursor-pointer"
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

      {/* YouTube Embed with JS API & Clean Cropping (Hides YouTube Titles, Channel, Buttons) */}
      {parsed.embedUrl && parsed.type === 'youtube' && (
        <div
          onClick={handleTogglePlay}
          className="relative w-full h-full overflow-hidden cursor-pointer bg-black"
        >
          <iframe
            ref={iframeRef}
            src={buildYouTubeEmbedUrl(parsed.embedUrl, {
              autoplay: autoPlay,
              mute: isMuted,
              loop: true,
              controls: false,
              origin: origin,
            })}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="w-[104%] h-[126%] -mt-[6.5%] -ml-[2%] border-0 pointer-events-none"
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

      {/* TOP-RIGHT SPEAKER BUTTON (Voice ON / OFF) */}
      {parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
          className="absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/85 backdrop-blur-md border border-[#10b981]/50 hover:border-[#10b981] hover:bg-black text-white transition-all shadow-xl hover:scale-105"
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

      {/* CENTER PLAY BUTTON (Visible when video is paused) */}
      {!isPlaying && parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <div
          onClick={handlePlay}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/45 backdrop-blur-[2px] cursor-pointer transition-opacity"
        >
          <button
            type="button"
            className="w-16 h-16 rounded-full bg-[#10b981] hover:bg-[#059669] text-black flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.7)] hover:scale-110 transition-transform"
          >
            <Play className="w-7 h-7 fill-current ml-1" />
          </button>
          <span className="text-xs font-black tracking-wider uppercase text-white bg-black/75 px-3.5 py-1 rounded-full border border-white/20 mt-3">
            Click to Play
          </span>
        </div>
      )}

      {/* BOTTOM CONTROL BAR (Always accessible on hover or tap) */}
      {parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <div className="absolute bottom-0 inset-x-0 z-20 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex items-center justify-between opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleTogglePlay();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-black/80 border border-white/20 hover:border-[#10b981] text-xs font-bold text-white transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#4ade80] fill-current" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-black/80 border border-white/20 hover:border-[#10b981] text-xs font-bold text-white transition-colors"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-300" />
                <span>Unmute</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Mute</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
