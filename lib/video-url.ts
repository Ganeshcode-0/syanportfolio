export interface ParsedVideoSource {
  type: 'mp4' | 'youtube' | 'vimeo' | 'instagram' | 'gdrive' | 'external';
  embedUrl: string;
  isVerticalHint: boolean;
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
          };
        }
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return { type: 'youtube', embedUrl: url, isVerticalHint: false };
      }
      const v = parsed.searchParams.get('v');
      if (v) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${v}?rel=0&modestbranding=1`,
          isVerticalHint: false,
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

    // Instagram Reels / Posts
    if (host === 'instagram.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && (parts[0] === 'reel' || parts[0] === 'reels' || parts[0] === 'p')) {
        const kind = parts[0] === 'reels' ? 'reel' : parts[0];
        const code = parts[1];
        return {
          type: 'instagram',
          embedUrl: `https://www.instagram.com/${kind}/${code}/embed/`,
          isVerticalHint: true,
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
