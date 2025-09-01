# API Keys Found in Your Universal AI Master App

## Supabase Configuration
**Location:** `src/lib/supabase.ts`
- **Supabase URL:** `https://tyelabzfsefqdoflwngc.supabase.co`
- **Supabase Key:** `sb_publishable_ziUYFI0mjzPCIzz7no3sww_hTHzGv_P`

## API Key Storage Systems
**Location:** `src/components/APIKeyManager.tsx`
- Stores AI API keys in localStorage under key: `'ai_api_keys'`
- Supports multiple providers: OpenAI, Anthropic, Google, etc.

**Location:** `src/components/APIEndpointConfig.tsx`
- Manages API endpoint configurations with keys
- Placeholder format: `sk-...` for OpenAI-style keys

## Note
The app uses localStorage to store user-entered API keys securely on the client side. No actual API keys are hardcoded in the source code - they are entered by users through the API Key Manager interface.

The only hardcoded credentials are the Supabase public keys which are safe to expose as they are meant for client-side usage.