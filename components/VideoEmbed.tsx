'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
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

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const parsed = parseVideoUrl(videoUrl);
  const isVertical = aspectRatio === '9:16' || parsed.isVerticalHint;

  // Stable YouTube embed URL (Never changes on mute/unmute so iframe never blinks or reloads)
  const youtubeEmbedSrc = useMemo(() => {
    if (!parsed.embedUrl || parsed.type !== 'youtube') return '';
    return buildYouTubeEmbedUrl(parsed.embedUrl, {
      autoplay: autoPlay,
      mute: false,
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

  // Toggle sound (Mute / Unmute)
  const handleToggleSound = useCallback(
    (e: React.MouseEvent) => {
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
    },
    [parsed.type, sendYouTubeCommand]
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

      {/* YouTube Embed with Clean Cropping (Hides YouTube Titles, Channel, Buttons) */}
      {parsed.embedUrl && parsed.type === 'youtube' && (
        <div
          onClick={handleTogglePlay}
          style={{ borderRadius: 'inherit' }}
          className="relative w-full h-full overflow-hidden cursor-pointer bg-black rounded-2xl"
        >
          {/* Top Guard Strip: Completely covers YouTube channel header, title, and buttons */}
          <div className="pointer-events-none absolute top-0 inset-x-0 h-14 sm:h-16 bg-black z-10" />

          {/* Bottom Guard Strip: Completely covers YouTube watermark / logo */}
          <div className="pointer-events-none absolute bottom-0 inset-x-0 h-10 sm:h-12 bg-black z-10" />

          <iframe
            ref={iframeRef}
            src={youtubeEmbedSrc}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className={`absolute inset-0 w-full h-full border-0 pointer-events-none origin-center ${
              isVertical ? 'scale-[1.45]' : 'scale-[1.35]'
            }`}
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

      {/* DEDICATED CONTROL BAR (Play/Pause + Voice ON/OFF) */}
      {parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <div className="absolute bottom-3 inset-x-0 z-30 flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b0b10]/95 border border-[#10b981]/50 shadow-xl">
            {/* Play / Pause Toggle Button */}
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

            {/* Speaker Toggle Button */}
            <button
              type="button"
              onClick={handleToggleSound}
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

      {/* TOP-RIGHT SPEAKER BUTTON (Quick Access) */}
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

      {/* CENTER BIG PLAY BUTTON (Visible when video is paused) */}
      {!isPlaying && parsed.embedUrl && parsed.type !== 'instagram' && parsed.type !== 'external' && (
        <div
          onClick={handlePlay}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50 cursor-pointer transition-opacity"
        >
          <button
            type="button"
            className="w-16 h-16 rounded-full bg-[#10b981] hover:bg-[#059669] text-black flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.7)] hover:scale-110 transition-transform"
          >
            <Play className="w-7 h-7 fill-current ml-1" />
          </button>
          <span className="text-xs font-black tracking-wider uppercase text-white bg-black/85 px-3.5 py-1 rounded-full border border-white/20 mt-3">
            Click to Play
          </span>
        </div>
      )}
    </div>
  );
}
