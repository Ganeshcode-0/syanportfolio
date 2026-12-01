export interface ParsedVideoSource {
  type: 'mp4' | 'youtube' | 'vimeo' | 'instagram' | 'gdrive' | 'external';
  embedUrl: string;
  isVerticalHint: boolean;
  thumbnailUrl?: string;
}

/**
 * Builds a standardized YouTube embed URL with JS API support for external play/pause/mute controls.
 */
export function buildYouTubeEmbedUrl(
  rawEmbedUrl: string,
  options: {
    autoplay?: boolean;
    mute?: boolean;
    loop?: boolean;
    controls?: boolean;
    origin?: string;
  } = {}
): string {
  const cleanBase = rawEmbedUrl.split('?')[0];
  const videoId = cleanBase.split('/').pop() || '';
  const params = new URLSearchParams();
  params.set('enablejsapi', '1');
  params.set('rel', '0');
  params.set('modestbranding', '1');
  params.set('iv_load_policy', '3');
  params.set('playsinline', '1');
  params.set('autoplay', options.autoplay ? '1' : '0');
  params.set('mute', options.mute ? '1' : '0');
  params.set('controls', options.controls ? '1' : '0');
  params.set('disablekb', '1');
  params.set('fs', '0');
  if (options.loop && videoId) {
    params.set('loop', '1');
    params.set('playlist', videoId);
  }
  if (options.origin) {
    params.set('origin', options.origin);
  }
  return `${cleanBase}?${params.toString()}`;
}

/**
 * Normalizes YouTube, Vimeo, Instagram Reel, Google Drive, and direct MP4 URLs
 * so the client can paste any link in /admin and play it seamlessly.
 */
export function parseVideoUrl(rawUrl: string): ParsedVideoSource {
  const url = (rawUrl || '').trim();
  if (!url) {
    return { type: 'mp4', embedUrl: '', isVerticalHint: false };
  }

  // Local path or direct video file
  if (
    url.startsWith('/') ||
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) ||
    url.includes('res.cloudinary.com') && url.includes('/video/')
  ) {
    return { type: 'mp4', embedUrl: url, isVerticalHint: false };
  }

  // YouTube (watch, shorts, youtu.be, embed)
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
          isVerticalHint: false,
          thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        if (id) {
          return {
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
            isVerticalHint: true,
            thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          };
        }
      }
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/')[2];
        return {
          type: 'youtube',
          embedUrl: url,
          isVerticalHint: false,
          thumbnailUrl: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined,
        };
      }
      const v = parsed.searchParams.get('v');
      if (v) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${v}?rel=0&modestbranding=1`,
          isVerticalHint: false,
          thumbnailUrl: `https://i.ytimg.com/vi/${v}/hqdefault.jpg`,
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const id = parts.find((p) => /^\d+$/.test(p));
      if (id) {
        return {
          type: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${id}?title=0&byline=0&portrait=0`,
          isVerticalHint: false,
        };
      }
    }

    // Instagram Reels / Posts / Shares
    if (host === 'instagram.com' || host === 'instagr.am') {
      const pathClean = parsed.pathname;
      const match = pathClean.match(/\/(reel|reels|p|tv|share\/reel)\/([A-Za-z0-9_-]+)/);
      if (match && match[2]) {
        const code = match[2];
        const kind = match[1].includes('p') ? 'p' : 'reel';
        return {
          type: 'instagram',
          embedUrl: `https://www.instagram.com/${kind}/${code}/embed/captioned/`,
          isVerticalHint: true,
        };
      }
    }

    // Streamable
    if (host === 'streamable.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const code = parts[0] === 'e' ? parts[1] : parts[0];
      if (code) {
        return {
          type: 'mp4',
          embedUrl: `https://streamable.com/e/${code}?autoplay=1&muted=1&loop=1`,
          isVerticalHint: false,
        };
      }
    }

    // Google Drive
    if (host === 'drive.google.com') {
      const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
      if (match?.[1]) {
        return {
          type: 'gdrive',
          embedUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
          isVerticalHint: false,
        };
      }
    }
  } catch {
    // Non-URL fallback
  }

  return { type: 'external', embedUrl: url, isVerticalHint: false };
}
