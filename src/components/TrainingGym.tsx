import React, { useState } from "react";
import { GPTv2k6 } from "../../services/gptv2k6";

const TrainingGym: React.FC = () => {
  const [genResult, setGenResult] = useState<Record<string, unknown> | null>(null);
  const handleMLGenerate = async () => {
    setGenResult({ status: 'pending' });
    try {
      const r = await GPTv2k6.command('ML', 'generateGenerators', { template: 'sample_campaign.js', name: `ml-${Date.now()}` });
      setGenResult(r as Record<string, unknown>);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setGenResult({ error: msg });
    }
  };

  return (
    <div className="space-y-4 text-white">
      <h2 className="text-xl font-bold">HYDN Training Gym 🏋️</h2>
      <p>
        Upload raw data → ML Monster filters → compress into golden DNA →
        Agents download as new skill trees.
      </p>
      <ul className="list-disc list-inside space-y-1">
        <li>📤 Upload Center – scrape transcripts, logs, referral results</li>
        <li>⚡ ML Monster – destroys &lt;85% quality, saves golden DNA</li>
        <li>📥 Download Center – 30-minute bootup = Bachelor’s Degree</li>
        <li>🌳 Skill Trees – Coding, Business, Knowledge, Stability</li>
      </ul>
      <div className="flex gap-2">
        <button className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700">
          Upload Data
        </button>
        <button className="px-4 py-2 bg-green-600 rounded hover:bg-green-700">
          Start Bootup
        </button>
        <button onClick={handleMLGenerate} className="px-4 py-2 bg-indigo-600 rounded hover:bg-indigo-700">
          ML → Generate Tasks
        </button>
      </div>

      {genResult && (
  <pre className="mt-2 p-2 bg-black/30 rounded text-xs">{JSON.stringify(genResult as unknown, null, 2)}</pre>
      )}
    </div>
  );
};

export default TrainingGym;
