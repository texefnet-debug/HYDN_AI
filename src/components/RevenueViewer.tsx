// HYDN_TAGS: ["component","revenueviewer","hydn"]
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';

const RevenueViewer: React.FC = () => {
  const [dailyActive, setDailyActive] = useState<number>(1000);
  const [conversion, setConversion] = useState<number>(0.01);
  const [arpu, setArpu] = useState<number>(0.5);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const runSim = async () => {
    try {
      const sim = await import('../../tools/revenue_simulator');
      const res = sim.simulateRevenue({ dailyActive, conversion, arpu });
      setResult(res as Record<string, unknown>);
    } catch (_e) {
      // fallback
      setResult({ daily: dailyActive * conversion * arpu });
    }
  };

  return (
    <Card className="bg-black/20 text-white">
      <CardHeader>
        <CardTitle>Revenue Simulator</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-2">
          <label>Daily Active Users</label>
          <input type="number" value={dailyActive} onChange={e=>setDailyActive(Number(e.target.value))} className="p-1 rounded bg-white/5" />
          <label>Conversion Rate</label>
          <input type="number" step="0.001" value={conversion} onChange={e=>setConversion(Number(e.target.value))} className="p-1 rounded bg-white/5" />
          <label>ARPU (USD)</label>
          <input type="number" step="0.01" value={arpu} onChange={e=>setArpu(Number(e.target.value))} className="p-1 rounded bg-white/5" />
          <div className="flex gap-2 mt-2">
            <Button onClick={runSim}>Run Simulation</Button>
          </div>
          {result && (
            <pre className="mt-2 text-sm bg-black/30 p-2 rounded">{JSON.stringify(result as unknown, null, 2)}</pre>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RevenueViewer;
