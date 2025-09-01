// HYDN_TAGS: ["supabase","hydn"]
// Lazy-load Supabase client to avoid bundling it into the initial vendor chunk.
// Callers should `await getSupabase()` before using the client.
// Configuration is read via typed env helpers (see src/env.ts).
import { HAS_SUPABASE, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } from '@/env';

let _supabasePromise: Promise<any> | null = null;

/**
 * Return a promise that resolves to a Supabase client when configured.
 * If Supabase is not configured (missing VITE_*), we reject with an informative Error.
 * Callers should handle this rejection or check `HAS_SUPABASE` before calling.
 */
export function getSupabase(): Promise<any> {
  if (!HAS_SUPABASE) {
    // When Supabase env is not configured, return null instead of rejecting.
    // Callers should check `HAS_SUPABASE` or the returned value before using it.
    // Keep a warning so health probes capture the situation but avoid throwing
    // during render/effects which causes noisy error logs.
    // eslint-disable-next-line no-console
    console.warn('[supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not configured; skipping Supabase initialization');
    return Promise.resolve(null);
  }

  if (!_supabasePromise) {
    _supabasePromise = import('@supabase/supabase-js').then((mod) => {
      return mod.createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY);
    });
  }
  return _supabasePromise;
}

// Backwards-compatible helper: call an async function with the loaded client.
export async function withSupabase<T = unknown, C = unknown>(fn: (client: C) => Promise<T>) {
  if (!HAS_SUPABASE) {
    throw new Error('[supabase] withSupabase: Supabase not configured');
  }
  const client = (await getSupabase()) as C;
  return fn(client);
}
