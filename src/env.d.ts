/// <reference types="vite/client" />
// Ambient typings for Vite env variables used in the client.
// Only variables prefixed with VITE_ are exposed to the browser bundle.

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_GENERATOR_WEBHOOK?: string;
  readonly VITE_ML_SERVER?: string;
  readonly VITE_GENERATOR_SERVER?: string;
  // Non-VITE variables are not exposed to the client by Vite; keep optional here
  readonly GENERATOR_SERVER?: string;
  readonly ML_SERVER?: string;
  readonly GENERATOR_WEBHOOK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
