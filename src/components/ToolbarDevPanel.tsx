import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ml, generator, webhook } from '@/lib/actions'

const BUTTONS = [
  { id: 'toolbar-train', shortId: 'train', label: 'Train', action: () => ml.train({ dataset: 'agents' }) },
  { id: 'toolbar-optimize', shortId: 'optimize', label: 'Optimize', action: () => ml.optimize({}) },
  { id: 'toolbar-referral', shortId: 'referral', label: 'Referral', action: () => generator.generate({ template: 'referral', name: 'quick' }) },
  { id: 'toolbar-payout', shortId: 'payout', label: 'Payout', action: () => webhook.requeue({ taskId: 'payout' }) },
  { id: 'toolbar-design', shortId: 'design', label: 'Design', action: () => ml.analyze({ system: 'pillar' }) },
  { id: 'toolbar-simulate', shortId: 'simulate', label: 'Simulate', action: () => generator.metrics() },
  { id: 'toolbar-gen-code', shortId: 'gen-code', label: 'Gen Code', action: () => generator.generate({ template: 'codegen', name: 'gen1' }) },
  { id: 'toolbar-review-code', shortId: 'review-code', label: 'Review Code', action: () => generator.generated() },
]

const ToolbarDevPanel: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([])
  const [loading, setLoading] = useState<Record<string, boolean>>({})

  const append = (entry: string) => {
    setLogs(prev => (prev.concat(`${new Date().toISOString()} ${entry}`)).slice(-100))
  }

  const fire = async (btnId: string, action: () => Promise<any>) => {
    setLoading(s => ({ ...s, [btnId]: true }))
    try {
      const res = await action()
      append(`${btnId} -> ${JSON.stringify(res).slice(0, 200)}`)
      // Normalize result into ok/status for external listeners
      const status = typeof res?.status === 'number' ? res.status : (res?.ok ? 200 : 0)
      const ok = Boolean(res?.ok || (typeof status === 'number' && status < 400))
      const shortId = (BUTTONS.find(b => b.id === btnId) as any)?.shortId || btnId
      // Emit a lightweight event so other UI (StatusBar) can react
      try {
        window.dispatchEvent(new CustomEvent('toolbar:result', { detail: { id: shortId, ok, status, time: Date.now() } }))
      } catch (evErr) {
        // ignore event failures
        // eslint-disable-next-line no-console
        console.debug('toolbar:result dispatch failed', evErr)
      }
    } catch (e) {
      append(`${btnId} -> ERROR ${String(e)}`)
      const shortId = (BUTTONS.find(b => b.id === btnId) as any)?.shortId || btnId
      try {
        window.dispatchEvent(new CustomEvent('toolbar:result', { detail: { id: shortId, ok: false, status: 0, time: Date.now() } }))
      } catch (evErr) {
        // eslint-disable-next-line no-console
        console.debug('toolbar:result dispatch failed', evErr)
      }
    } finally {
      setLoading(s => ({ ...s, [btnId]: false }))
    }
  }

  return (
    <div className="p-4 bg-gray-900 border border-gray-700 rounded-md">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        {BUTTONS.map(b => (
          <Button key={b.id} data-testid={b.id} disabled={!!loading[b.id]} onClick={() => fire(b.id, b.action)}>
            {b.label} {loading[b.id] ? '...' : null}
          </Button>
        ))}
      </div>
      <div className="p-2 bg-black/20 rounded h-36 overflow-auto" aria-live="polite">
        <pre className="text-xs text-gray-300">{logs.join('\n')}</pre>
      </div>
    </div>
  )
}

export default ToolbarDevPanel
