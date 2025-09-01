import React from 'react'

type ResultEvent = {
  id: string
  ok: boolean
  status?: number
}

const StatusBar: React.FC = () => {
  const [total, setTotal] = React.useState(0)
  const [okCount, setOk] = React.useState(0)
  const [errCount, setErr] = React.useState(0)
  const [last5, setLast5] = React.useState<Array<{ t:number; id:string; ok:boolean; status?:number }>>([])

  React.useEffect(() => {
    const onResult = (e: Event) => {
      const detail = (e as CustomEvent<ResultEvent>).detail
      if (!detail) return
      setTotal(v => v + 1)
      setOk(v => v + (detail.ok ? 1 : 0))
      setErr(v => v + (detail.ok ? 0 : 1))
      setLast5(v => [{ t: Date.now(), ...detail }, ...v].slice(0, 5))
    }

    window.addEventListener('toolbar:result', onResult as EventListener)
    // Lightweight polling for ML/Gen/Hook endpoints (optional; uses VITE_* envs)
    let stopped = false
    const POLL_MS = 8000
    const mlUrl = (import.meta.env.VITE_ML_SERVER as string) || ''
    const genUrl = (import.meta.env.VITE_GENERATOR_SERVER as string) || ''
    const hookUrl = (import.meta.env.VITE_GENERATOR_WEBHOOK as string) || ''

    const ping = async (url: string) => {
      if (!url) return true
      try {
        const r = await fetch(url, { method: 'HEAD' })
        return r.ok
      } catch (e) {
        return false
      }
    }

    const loop = async () => {
      while (!stopped) {
        const [m, g, h] = await Promise.all([ping(mlUrl), ping(genUrl), ping(hookUrl)])
        setOk(prev => prev) // noop to keep eslint happy
        // map to chips via last5 ferreted-in values: dispatch synthetic small events to keep UI in sync
        try {
          window.dispatchEvent(new CustomEvent('toolbar:result', { detail: { id: 'ml-ping', ok: Boolean(m), status: m ? 200 : 0 } }))
        } catch {}
        try { window.dispatchEvent(new CustomEvent('toolbar:result', { detail: { id: 'gen-ping', ok: Boolean(g), status: g ? 200 : 0 } })) } catch {}
        try { window.dispatchEvent(new CustomEvent('toolbar:result', { detail: { id: 'hook-ping', ok: Boolean(h), status: h ? 200 : 0 } })) } catch {}
        await new Promise(r => setTimeout(r, POLL_MS))
      }
    }
    void loop()

    return () => {
      stopped = true
      window.removeEventListener('toolbar:result', onResult as EventListener)
    }
  }, [])

  return (
    <div
      className="flex items-center gap-2 px-2 py-1 rounded-md bg-black/30 border border-white/10 text-xs"
      data-testid="statusbar-toolbar"
      title={`Toolbar results — total:${total} ok:${okCount} err:${errCount}`}
    >
      <span className={okCount > 0 ? 'text-green-400' : 'text-white/80'}>OK: {okCount}</span>
      <span className={errCount > 0 ? 'text-red-400' : 'text-white/80'}>ERR: {errCount}</span>
      <span className="text-white/60">Total: {total}</span>
    </div>
  )
}

export default StatusBar
