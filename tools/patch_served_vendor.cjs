const fs = require('fs');
const path = require('path');
const target = path.resolve(__dirname, '..', 'dist', 'assets', 'vendor_misc-D1iri7jJ.js');
let s = fs.readFileSync(target, 'utf8');
// Replace the first occurrence of the Je assignment guard with a safe initialize + reassign after import
s = s.replace(/var Je=\([^;]+\);\nimport\{r as L\}from"\.\/vendor_react-[^\"]+";/, function(m) {
  // Build replacement maintaining the import
  const importMatch = m.match(/import\{r as L\}from"(.*)";/);
  const importStmt = importMatch ? `import{r as L}from"${importMatch[1]}";` : '';
  return `// Hotfix: initialize Je as noop then reassign after React import\nvar Je = function(){};\n${importStmt}\nJe = (typeof L!==\"undefined\"&&L?(typeof window<\"u\"?L.useLayoutEffect:L.useEffect):function(){});`;
});
fs.writeFileSync(target, s, 'utf8');
console.log('patched', target);
