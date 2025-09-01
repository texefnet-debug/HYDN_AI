#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const raw = process.argv.slice(2).join(' ').trim();
if(!raw){
  console.log('Usage: node tools/page_scaffold.cjs "Page Name"');
  process.exit(1);
}
const name = raw;
const slug = name.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-_]/g,'');
const pagesDir = path.join(__dirname, '..', 'src', 'pages');
const filename = `${slug}.tsx`;
const target = path.join(pagesDir, filename);

if(fs.existsSync(target)){
  console.log('Refusing to overwrite existing file:', target);
  process.exit(1);
}

const componentName = name.replace(/[^a-zA-Z0-9]/g,'').replace(/^[a-z]/, s => s.toUpperCase()) + 'Page';
const content = `import React from 'react';

const ${componentName}: React.FC = () => {
  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold">${name}</h1>
      <p>🚀 Starter page created by page_scaffold.cjs</p>
      <div className="mt-4">
        <button className="px-3 py-1 bg-purple-600 text-white rounded">Placeholder CTA</button>
      </div>
    </div>
  );
};

export default ${componentName};
`;

fs.mkdirSync(pagesDir, { recursive: true });
fs.writeFileSync(target, content, 'utf8');
console.log('Created page:', target);

// also append to src/pages_manifest.json so App can auto-register
const manifestPath = path.join(__dirname, '..', 'src', 'pages_manifest.json');
let manifest = [];
if (fs.existsSync(manifestPath)) {
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8') || '[]'); } catch(e) { manifest = []; }
}
manifest.push({ name, path: `/${slug}`, file: `./pages/${filename}` });
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
console.log('Updated pages manifest:', manifestPath);
