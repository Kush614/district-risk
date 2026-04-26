// Browser-side cache for LLM responses. 24h TTL, versioned, scoped per scene+lang.
// Goal: demo never breaks even if IonRouter is down or rate-limited.

const VERSION = "v2"; // v2: cascade schema fix — invalidate v1 cascade refusals
const PREFIX = `dr-cache-${VERSION}`;
const TTL_MS = 24 * 60 * 60 * 1000;

type Entry<T> = { value: T; ts: number };

export function getCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(`${PREFIX}:${key}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Entry<T>;
    if (Date.now() - parsed.ts > TTL_MS) {
      window.localStorage.removeItem(`${PREFIX}:${key}`);
      return null;
    }
    return parsed.value;
  } catch {
    return null;
  }
}

export function setCache<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    const entry: Entry<T> = { value, ts: Date.now() };
    window.localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(entry));
  } catch {
    // quota exceeded or disabled — silent
  }
}

export function clearCache(): void {
  if (typeof window === "undefined") return;
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => window.localStorage.removeItem(k));
}

export function listCacheKeys(): { key: string; ts: number; bytes: number }[] {
  if (typeof window === "undefined") return [];
  return Object.keys(window.localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .map((k) => {
      const raw = window.localStorage.getItem(k) ?? "";
      try {
        const { ts } = JSON.parse(raw) as Entry<unknown>;
        return { key: k.replace(`${PREFIX}:`, ""), ts, bytes: raw.length };
      } catch {
        return { key: k.replace(`${PREFIX}:`, ""), ts: 0, bytes: raw.length };
      }
    });
}

/** Get-or-fetch with optional force-refresh. Returns whether the value was cached. */
export async function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  opts: { forceFresh?: boolean } = {}
): Promise<{ value: T; cached: boolean; ts: number }> {
  if (!opts.forceFresh) {
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(`${PREFIX}:${key}`);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as Entry<T>;
          if (Date.now() - parsed.ts <= TTL_MS) {
            return { value: parsed.value, cached: true, ts: parsed.ts };
          }
        } catch {
          /* ignore */
        }
      }
    }
  }
  const value = await fetcher();
  setCache(key, value);
  return { value, cached: false, ts: Date.now() };
}

/**
 * Replay a cached stream-style text by emitting chunks with realistic timing.
 * Lets the cinematic streaming UI work even when serving from cache.
 */
export async function replayStream(
  text: string,
  onChunk: (s: string) => void,
  signal?: AbortSignal
): Promise<void> {
  // Split on word boundaries for a natural cadence
  const tokens = text.match(/\s*\S+/g) ?? [];
  for (const t of tokens) {
    if (signal?.aborted) return;
    onChunk(t);
    // 12-30ms per token — close to real streaming feel without being slow
    await new Promise((r) => setTimeout(r, 12 + Math.random() * 18));
  }
}
