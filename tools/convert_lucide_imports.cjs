const fs = require('fs');
const path = require('path');

function kebabCase(name){
  // PascalCase or camelCase to kebab-case, keep digits
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z0-9]+)/g,'$1-$2')
    .replace(/_/g,'-')
    .replace(/\s+/g,'-')
    .toLowerCase();
}

function processFile(file){
  let src = fs.readFileSync(file,'utf8');
  const importRegex = /import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"];?/g;
  let m;
  let changed = false;
  let newSrc = src.replace(importRegex, (match, group)=>{
    const names = group.split(',').map(s=>s.trim()).filter(Boolean);
    if(names.length===0) return match;
    const importLines = names.map(name=>{
      const keb = kebabCase(name);
      // Per-icon ESM path in lucide-react package
      return `import ${name} from 'lucide-react/dist/esm/icons/${keb}.js';`;
    }).join('\n');
    changed = true;
    return importLines;
  });
  if(changed){
    fs.writeFileSync(file,newSrc,'utf8');
    console.log('Updated', path.relative(process.cwd(), file));
  }
}

function walk(dir){
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for(const e of entries){
    const full = path.join(dir, e.name);
    if(e.isDirectory()){
      if(e.name === 'node_modules' || e.name === 'dist') continue;
      walk(full);
    } else if(e.isFile() && /\.(tsx|ts|jsx|js)$/.test(e.name)){
      processFile(full);
    }
  }
}

const root = path.resolve(__dirname, '..');
walk(path.join(root, 'src'));
console.log('done');
