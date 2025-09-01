Security and Secrets

- Never commit `.env` or secrets. `.env` is ignored by `.gitignore` and a `.env.example` is provided.
- Client-side keys: Only `VITE_*` vars are exposed. Supabase client uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Server-side secrets (Stripe, service role keys) must live in serverless env vars or on the server (never shipped to the browser).

Git pre-commit hook (optional)

- To prevent accidental commits of `.env`, set a local hooks path and add a simple guard:

```
mkdir -p .githooks
cat > .githooks/pre-commit << 'SH'
#!/usr/bin/env sh
if git diff --cached --name-only | grep -E '^\.env$' >/dev/null; then
  echo "Refusing to commit .env. Use .env.example for templates." >&2
  exit 1
fi
SH
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
```

Stripe webhook

- `src/serverless/stripe-webhook.js` verifies signatures if `STRIPE_WEBHOOK_SECRET` is set; ensure raw body is available and signing secrets are set in the platform.

