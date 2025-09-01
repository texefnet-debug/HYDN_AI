export const isDev = import.meta.env.MODE !== 'production';
export const allowExternal = import.meta.env.VITE_ALLOW_EXTERNAL === 'true' || false;
export const services = {
  ml: import.meta.env.VITE_ML_ORIGIN || 'http://127.0.0.1:9876',
  generator: import.meta.env.VITE_GENERATOR_ORIGIN || 'http://127.0.0.1:9880'
};

export const supabase = { enabled: !!import.meta.env.VITE_SUPABASE_URL };
// Safe environment helpers for client-side code.
// Avoid calling external services when placeholder env vars are missing.
export const VITE_SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
export const VITE_SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

export const HAS_SUPABASE = Boolean(VITE_SUPABASE_URL && VITE_SUPABASE_ANON_KEY);

// Helper that returns a safe supabase client config or null when not configured.
export function getSupabaseConfig() {
  if (!HAS_SUPABASE) return null;
  return { url: VITE_SUPABASE_URL, anonKey: VITE_SUPABASE_ANON_KEY };
}
