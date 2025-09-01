// HYDN_TAGS: ["component","generators","hydn"]
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';

const Generators: React.FC = () => {
  const [trainRes, setTrainRes] = useState<Record<string, unknown> | null>(null);
  const [analyzeRes, setAnalyzeRes] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const ML_BASE = (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_ML_SERVER || 'http://localhost:9876'
  const GEN_BASE = (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_GENERATOR_SERVER || 'http://localhost:9880'

  const runTrain = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${ML_BASE}/ml/train`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ samples: 20 }) });
      const json = await res.json();
      setTrainRes(json);
    } catch (e) {
      setTrainRes({ error: String(e) });
    } finally { setLoading(false); }
  };

  const runAnalyze = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${ML_BASE}/ml/analyze`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: 'sample data' }) });
      const json = await res.json();
      setAnalyzeRes(json);
    } catch (e) {
      setAnalyzeRes({ error: String(e) });
    } finally { setLoading(false); }
  };

  return (
    <Card className="bg-black/20 text-white">
      <CardHeader>
        <CardTitle>Generators → ML API</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-2">
          <Button onClick={async () => {
            try {
              const res = await fetch(`${GEN_BASE}/templates`);
              const json = await res.json();
              alert('Templates: ' + JSON.stringify(json));
            } catch (e) { alert('Generator server not running'); }
          }}>List Templates</Button>
          <Button onClick={async () => {
            try {
              const res = await fetch(`${GEN_BASE}/generate`, { method: 'POST', headers: { 'content-type':'application/json'}, body: JSON.stringify({ template: 'sample_campaign.js', name: 'quick' }) });
              const json = await res.json();
              alert('Generated: ' + JSON.stringify(json));
            } catch (e) { alert('Generator server not running'); }
          }}>Generate (server)</Button>
        </div>
        <div className="flex gap-2">
          <Button onClick={runTrain} disabled={loading}>Train (local ML)</Button>
          <Button onClick={runAnalyze} disabled={loading}>Analyze (local ML)</Button>
        </div>
  {trainRes && <pre className="mt-2 text-sm bg-black/30 p-2 rounded">{(String(JSON.stringify(trainRes as unknown, null, 2)) as string)}</pre>}
  {analyzeRes && <pre className="mt-2 text-sm bg-black/30 p-2 rounded">{(String(JSON.stringify(analyzeRes as unknown, null, 2)) as string)}</pre>}
      </CardContent>
    </Card>
  );
};

export default Generators;
