import React, { useEffect, useMemo, useState } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { HAS_SUPABASE } from '@/env'

// Small helper to fetch with timeout and a single retry.
const fetchWithTimeout = async (url: string, ms = 3000, attempts = 2) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { method: 'GET', cache: 'no-store', signal: controller.signal });
    clearTimeout(id);
    return { ok: res.ok || res.status === 404, status: res.status };
  } catch (err: any) {
    clearTimeout(id);
    if (attempts > 1) {
      // small backoff
      await new Promise((r) => setTimeout(r, 300));
      return fetchWithTimeout(url, Math.min(10000, ms * 2), attempts - 1);
    }
    const msg = err && err.message ? String(err.message) : 'network error';
    return { ok: false, error: msg };
  }
}

const ping = async (url: string) => fetchWithTimeout(url, 3000, 2)

const Dot = ({ up }: { up: boolean }) => (
  <span
    aria-hidden
    className={`inline-block w-2.5 h-2.5 rounded-full ${up ? 'bg-green-500' : 'bg-red-600'}`}
  />
)

const ServerStatus: React.FC = () => {
  const [mlUp, setMlUp] = useState<{up:boolean;info?:any}>({up:false})
  const [genUp, setGenUp] = useState<{up:boolean;info?:any}>({up:false})
  const [hookUp, setHookUp] = useState<{up:boolean;info?:any}>({up:false})

  const ML_BASE = useMemo(() => (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_ML_SERVER || 'http://127.0.0.1:9876', [])
  const GEN_BASE = useMemo(() => (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_GENERATOR_SERVER || 'http://127.0.0.1:9880', [])
  const HOOK_BASE = useMemo(() => (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_GENERATOR_WEBHOOK || 'http://127.0.0.1:9980', [])

  useEffect(() => {
    let mounted = true
    const poll = async () => {
      const [m, g, h] = await Promise.all([
        ping(`${ML_BASE}/`),
        ping(`${GEN_BASE}/generated`),
        ping(`${HOOK_BASE}/results`),
      ])
      if (!mounted) return
      setMlUp({ up: Boolean(m && m.ok), info: m })
      setGenUp({ up: Boolean(g && g.ok), info: g })
      setHookUp({ up: Boolean(h && h.ok), info: h })
    }
    poll()
    const id = setInterval(poll, 5000)
    return () => {
      mounted = false
      clearInterval(id)
    }
  }, [ML_BASE, GEN_BASE, HOOK_BASE])

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className="flex items-center gap-3 text-xs px-2 py-1 rounded-md bg-black/30 border border-white/10 cursor-default"
          title={`ML: ${mlUp ? 'up' : 'down'} | Gen: ${genUp ? 'up' : 'down'} | Hook: ${hookUp ? 'up' : 'down'}`}
          aria-label="Endpoint health status"
          data-testid="server-status"
        >
          <span className="flex items-center gap-1 text-white/80"><span data-testid="ml-dot"><Dot up={mlUp.up} /></span> ML</span>
          <span className="flex items-center gap-1 text-white/80"><span data-testid="gen-dot"><Dot up={genUp.up} /></span> Gen</span>
          <span className="flex items-center gap-1 text-white/80"><span data-testid="hook-dot"><Dot up={hookUp.up} /></span> Hook</span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-sm">
        <div className="space-y-1">
          <div className="font-medium">Resolved endpoints</div>
          <div className="text-xs text-white/80">ML: {ML_BASE}/ — {mlUp.info?.error ? String(mlUp.info.error) : mlUp.info?.status}</div>
          <div className="text-xs text-white/80">Gen: {GEN_BASE}/generated — {genUp.info?.error ? String(genUp.info.error) : genUp.info?.status}</div>
          <div className="text-xs text-white/80">Hook: {HOOK_BASE}/results — {hookUp.info?.error ? String(hookUp.info.error) : hookUp.info?.status}</div>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

export default ServerStatus
