// HYDN_TAGS: ["page","tasksadmin","hydn"]
import React, { useEffect, useState } from 'react';

interface ResultItem {
  taskId: number;
  success: boolean;
  error?: string;
  log?: string;
  processedAt: number;
  response?: unknown;
}

const RESULTS_BASE = (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_GENERATOR_WEBHOOK || 'http://127.0.0.1:9980';

const TasksAdmin: React.FC = () => {
  const [results, setResults] = useState<ResultItem[]>([]);
  const [failedLogs, setFailedLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${RESULTS_BASE}/results`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      if (!j || !j.ok) throw new Error('Bad payload');
      setResults(Array.isArray(j.results) ? j.results : []);
      setFailedLogs(Array.isArray(j.failedLogs) ? j.failedLogs : []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  const latest = [...results].sort((a,b)=> b.processedAt - a.processedAt);

  return (
    <div className="p-6 text-white">
      <h2 className="text-2xl font-bold mb-4">Tasks Admin</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Reads task results from the local webhook receiver at <code>{RESULTS_BASE}/results</code>. For production, back this with a server endpoint.
      </p>
      {error && <div className="mb-3 text-red-400">Error: {error}</div>}
      <div className="mb-3 text-xs">Total: {results.length} • Success: {results.filter(r=>r.success).length} • Fail: {results.filter(r=>!r.success).length}</div>
      <div className="overflow-auto rounded border border-slate-700/50">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-800/60">
            <tr>
              <th className="text-left p-2">Task</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">When</th>
              <th className="text-left p-2">Error/Log</th>
            </tr>
          </thead>
          <tbody>
            {latest.slice(0,100).map(r => (
              <tr key={r.taskId} className="odd:bg-slate-900/40">
                <td className="p-2">#{r.taskId}</td>
                <td className="p-2">{r.success ? 'OK' : 'FAIL'}</td>
                <td className="p-2">{new Date(r.processedAt).toLocaleString()}</td>
                <td className="p-2">
                  {!r.success ? (
                    <div>
                      {r.log ? (
                        <a className="underline mr-2" href={`${RESULTS_BASE}/log?file=${encodeURIComponent(r.log)}`} target="_blank" rel="noreferrer">{r.log}</a>
                      ) : r.error ? (
                        <span className="text-red-300 mr-2">{r.error}</span>
                      ) : null}
                      <button onClick={async ()=>{
                        try{
                          const p = await fetch(`${RESULTS_BASE}/requeue`, { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ taskId: r.taskId }) });
                          if (!p.ok) throw new Error('requeue failed');
                          await load();
                        }catch(e){ alert('Requeue failed: '+(e && e.message || e)); }
                      }} className="px-2 py-1 bg-yellow-600 rounded text-xs">Requeue</button>
                    </div>
                  ) : (
                    '-' 
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {failedLogs.length > 0 && (
        <div className="mt-3 text-xs">Failed logs ({failedLogs.length}): {failedLogs.join(', ')}</div>
      )}
      <div className="mt-4">
        <button onClick={load} disabled={loading} className="px-3 py-1 rounded bg-purple-600 hover:bg-purple-700 disabled:opacity-50">Refresh</button>
      </div>
    </div>
  );
};

export default TasksAdmin;
