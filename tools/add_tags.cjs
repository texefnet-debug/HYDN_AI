#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');

function listFiles(dir, exts) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) {
      out.push(...listFiles(p, exts));
    } else if (exts.includes(path.extname(name))) {
      out.push(p);
    }
  }
  return out;
}

function makeTagsForFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const parts = rel.split('/');
  const tags = new Set();
  // type tags
  if (parts.includes('components')) tags.add('component');
  if (parts.includes('pages')) tags.add('page');
  if (parts.includes('services')) tags.add('service');
  if (parts.includes('tools')) tags.add('tool');
  if (parts.includes('docs')) tags.add('doc');
  // name-based tags
  const name = path.basename(filePath, path.extname(filePath));
  name.split(/[^A-Za-z0-9]+/).filter(Boolean).forEach(w=>tags.add(w.toLowerCase()));
  // always add hydn
  tags.add('hydn');
  return Array.from(tags);
}

function run() {
  if (!fs.existsSync(SRC)) {
    console.error('No src/ folder found, aborting');
    process.exit(1);
  }

  const files = listFiles(SRC, ['.ts', '.tsx', '.js', '.jsx']);
  const modified = [];

  for (const f of files) {
    const content = fs.readFileSync(f, 'utf8');
    if (/HYDN_TAGS:/i.test(content)) continue;
    const tags = makeTagsForFile(f);
    const header = `// HYDN_TAGS: ${JSON.stringify(tags)}\n`;
    fs.writeFileSync(f, header + content, 'utf8');
    modified.push(path.relative(ROOT, f));
  }

  console.log('HYDN tags added to', modified.length, 'files');
  if (modified.length) console.log(modified.join('\n'));
}

run();
