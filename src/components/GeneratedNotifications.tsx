import React, { useEffect, useState } from 'react';

interface ResultItem {
  taskId: number;
  success: boolean;
  error?: string;
  log?: string;
  processedAt: number;
}

type Env = { VITE_GENERATOR_WEBHOOK?: string }
const RESULTS_URL = (
  (import.meta as unknown as { env: Env }).env.VITE_GENERATOR_WEBHOOK
) || 'http://127.0.0.1:9980';

const GeneratedNotifications: React.FC = () => {
  const [results, setResults] = useState<ResultItem[]>([]);
  const [failedLogs, setFailedLogs] = useState<string[]>([]);

  const refresh = async () => {
    try {
      const res = await fetch(`${RESULTS_URL}/results`, { cache: 'no-store' });
      const j = await res.json();
      if (j && j.ok) {
        setResults(j.results || []);
        setFailedLogs(j.failedLogs || []);
      }
    } catch (_) {
      // swallow network errors in dev-only notifier
    }
  };

  useEffect(() => {
    if (!import.meta.env.DEV) return; // dev-only panel
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  if (!import.meta.env.DEV) return null;

  const latest = [...results].sort((a,b)=> b.processedAt - a.processedAt).slice(0,5);
  const okCount = results.filter(r => r.success).length;
  const failCount = results.length - okCount;

  return (
    <div className="flex items-center gap-3 text-xs">
      <span>Tasks: <strong>{results.length}</strong> ✅{okCount} ❌{failCount}</span>
      {failedLogs.length > 0 && (
        <span title={failedLogs.join('\n')}>Failed logs: {failedLogs.length}</span>
      )}
      {latest.length > 0 && (
        <span>Latest: {latest.map(r => `#${r.taskId} ${r.success ? 'ok' : 'fail'}`).join(', ')}</span>
      )}
    </div>
  );
};

export default GeneratedNotifications;
