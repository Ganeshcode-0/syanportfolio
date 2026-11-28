import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

type StorageMode = 'upstash' | 'supabase' | 'local';

export function getUpstashCredentials(): { url: string; token: string } | null {
  const directUrl =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REST_API_URL ||
    process.env.REDIS_REST_URL ||
    process.env.UPSTASH_URL;

  const directToken =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REST_API_TOKEN ||
    process.env.REDIS_REST_TOKEN ||
    process.env.UPSTASH_TOKEN;

  if (directUrl && directToken) {
    return { url: directUrl.trim(), token: directToken.trim() };
  }

  // Auto-detect any prefixed Upstash / KV keys injected by Vercel integrations
  for (const [k, v] of Object.entries(process.env)) {
    if (!v) continue;
    if (k.endsWith('_REST_URL') || k.endsWith('_REST_API_URL')) {
      const tokenKey = k.replace(/_URL$/, '_TOKEN');
      const tokenVal = process.env[tokenKey];
      if (tokenVal) {
        return { url: v.trim(), token: tokenVal.trim() };
      }
    }
  }

  return null;
}

export function getStorageMode(): StorageMode {
  if (getUpstashCredentials()) {
    return 'upstash';
  }
  if (
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return 'supabase';
  }
  return 'local';
}

function upstashHeaders(): HeadersInit {
  const creds = getUpstashCredentials();
  return {
    Authorization: `Bearer ${creds?.token || ''}`,
    'Content-Type': 'application/json',
  };
}

function supabaseHeaders(): HeadersInit {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Reads a JSON value from Upstash Redis, Supabase PostgREST (`portfolio_kv` table),
 * or local `data/<key>.json` depending on configured environment variables.
 */
export async function kvGet<T>(key: string, localFilename: string): Promise<T | null> {
  const mode = getStorageMode();

  if (mode === 'upstash') {
    const creds = getUpstashCredentials()!;
    const base = creds.url.replace(/\/$/, '');
    const res = await fetch(`${base}/get/${encodeURIComponent(key)}`, {
      headers: upstashHeaders(),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: string | T | null };
    if (body.result == null) return null;
    if (typeof body.result === 'string') {
      try {
        return JSON.parse(body.result) as T;
      } catch {
        return null;
      }
    }
    return body.result as T;
  }

  if (mode === 'supabase') {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, '');
    const res = await fetch(
      `${base}/rest/v1/portfolio_kv?key=eq.${encodeURIComponent(key)}&select=value`,
      {
        headers: supabaseHeaders(),
        cache: 'no-store',
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ value?: T }>;
    return rows[0]?.value ?? null;
  }

  try {
    const raw = await fs.readFile(path.join(DATA_DIR, localFilename), 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function kvSet<T>(
  key: string,
  localFilename: string,
  value: T
): Promise<void> {
  const mode = getStorageMode();

  if (mode === 'upstash') {
    const creds = getUpstashCredentials()!;
    const base = creds.url.replace(/\/$/, '');
    const res = await fetch(`${base}/set/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: upstashHeaders(),
      body: JSON.stringify(value),
    });
    if (!res.ok) {
      throw new Error(`Upstash write failed (${res.status})`);
    }
    return;
  }

  if (mode === 'supabase') {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, '');
    const res = await fetch(`${base}/rest/v1/portfolio_kv?on_conflict=key`, {
      method: 'POST',
      headers: {
        ...supabaseHeaders(),
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        key,
        value,
        updated_at: new Date().toISOString(),
      }),
    });
    if (!res.ok) {
      const msg = await res.text();
      throw new Error(`Supabase write failed (${res.status}): ${msg}`);
    }
    return;
  }

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      path.join(DATA_DIR, localFilename),
      JSON.stringify(value, null, 2),
      'utf8'
    );
  } catch (err: unknown) {
    const error = err as NodeJS.ErrnoException;
    if (error?.code === 'EROFS') {
      throw new Error(
        'Vercel serverless functions are read-only. To save changes live in production, connect free Upstash Redis (or Supabase) in Vercel Storage / Environment Variables.'
      );
    }
    throw err;
  }
}
