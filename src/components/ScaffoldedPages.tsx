import React from 'react';
import pagesManifest from '@/pages_manifest.json';
import { Link } from 'react-router-dom';

const ScaffoldedPages: React.FC = () => {
  if (!import.meta.env.DEV) return null; // dev-only helper
  type Page = { path: string; name: string };
  const pages = Array.isArray(pagesManifest) ? (pagesManifest as unknown as Page[]) : [] as Page[];
  if (pages.length === 0) return null;
  return (
    <div className="mt-4 p-3 rounded border border-slate-700/50 bg-slate-900/30 text-xs">
      <div className="font-semibold mb-2">Scaffolded Pages</div>
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <Link key={p.path} to={p.path} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700">
            {p.name}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ScaffoldedPages;

