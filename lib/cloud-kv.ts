import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

type StorageMode = 'upstash' | 'supabase' | 'local';

export function getStorageMode(): StorageMode {
  if (
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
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
  return {
    Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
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
    const base = process.env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '');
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
    const base = process.env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '');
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

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, localFilename),
    JSON.stringify(value, null, 2),
    'utf8'
  );
}
