/**
 * Ensures URLs saved from /admin only use safe http/https or local relative paths.
 */
export function isSafeMediaOrWebUrl(raw: string): boolean {
  const val = (raw || '').trim();
  if (!val) return true;
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
