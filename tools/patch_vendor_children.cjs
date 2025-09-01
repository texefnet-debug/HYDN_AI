#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function patchFile(file){
  let s = fs.readFileSync(file,'utf8');
  const orig = /\bL\.Children\b/g;
  if(!orig.test(s)) return false;
  s = s.replace(/\bL\.Children\b/g, '(L==null?void 0:L.Children)||{}');
  fs.writeFileSync(file,s,'utf8');
  console.log('[patch_children] patched', path.basename(file));
  return true;
}

function runOn(dir){
  if(!fs.existsSync(dir)) return 0;
  const files = fs.readdirSync(dir).filter(f=>/\.js$/.test(f));
  let patched = 0;
  for(const f of files) if(patchFile(path.join(dir,f))) patched++;
  return patched;
}

let total = 0;
total += runOn(path.join(process.cwd(),'dist','assets'));
total += runOn(path.join(process.cwd(),'tools','extracted','assets'));
if(total===0) console.log('[patch_children] no matches');
else console.log('[patch_children] total patched', total);

process.exit(0);
