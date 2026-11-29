'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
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

  const parsed = parseVideoUrl(showreel?.videoUrl || '');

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
    }
  }, [parsed.type, userPaused]);

  // IntersectionObserver: gracefully debounced auto-pause when scrolled out of view
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const element = parsed.type === 'mp4' ? videoRef.current : containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }

        scrollTimeoutRef.current = setTimeout(() => {
          if (entry.isIntersecting) {
            if (!userPaused) {
              if (parsed.type === 'mp4' && videoRef.current) {
                videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
              } else if (parsed.type === 'youtube') {
                sendYouTubeCommand('playVideo');
                setIsPlaying(true);
              }
            }
          } else {
            if (parsed.type === 'mp4' && videoRef.current) {
              videoRef.current.pause();
            } else if (parsed.type === 'youtube') {
              sendYouTubeCommand('pauseVideo');
            }
            setIsPlaying(false);
          }
        }, 180);
      },
      { threshold: 0.15 }
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [parsed.type, userPaused, sendYouTubeCommand]);

  if (!showreel?.enabled) return null;

  // Middle click toggles play / pause
  const handleTogglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isPlaying) {
      setIsPlaying(false);
      setUserPaused(true);
      if (parsed.type === 'mp4' && videoRef.current) {
        videoRef.current.pause();
      } else if (parsed.type === 'youtube') {
        sendYouTubeCommand('pauseVideo');
      }
    } else {
      setIsPlaying(true);
      setUserPaused(false);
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
      {/* Sleek, Proportional 16:9 Showcase Frame */}
      <div
        ref={containerRef}
        onClick={() => handleTogglePlay()}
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
        ) : parsed.embedUrl && parsed.type === 'youtube' ? (
          /* Cropped YouTube iframe wrapper: clips out YouTube title, channel name, and top controls */
          <div className="relative w-full h-full overflow-hidden pointer-events-none bg-black">
            <iframe
              ref={iframeRef}
              src={buildYouTubeEmbedUrl(parsed.embedUrl, {
                autoplay: true,
                mute: isMuted,
                loop: true,
                controls: false,
              })}
              title={showreel.title || 'Showcase Reel'}
              className="w-[106%] h-[130%] -mt-[7.5%] -ml-[3%] border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        ) : parsed.embedUrl && (parsed.type === 'vimeo' || parsed.type === 'gdrive') ? (
          <div className="relative w-full h-full overflow-hidden pointer-events-none">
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
            <div className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/90 border border-[#10b981]/50 shadow-2xl backdrop-blur-sm">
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
