const fs = require('fs');
const path = require('path');
const god = require('./god_of_code');

function sniffAndHeal(){
  const tools = path.resolve(process.cwd(), 'tools');
  const out = path.join(tools, 'ml_artifacts');
  if (!fs.existsSync(out)) fs.mkdirSync(out, { recursive: true });
  const alerts = [];
  try{
    const tracesDir = path.join(tools,'observe_artifacts');
    const traces = fs.existsSync(tracesDir) ? fs.readdirSync(tracesDir).filter(f=>f.endsWith('.json')) : [];
    for (const t of traces){
      const j = JSON.parse(fs.readFileSync(path.join(tracesDir,t),'utf8'));
      if (j && j.runs){
        for (const r of j.runs) if (r.status==='error') alerts.push({ trace: t, error: r.error, route: r.url });
      }
    }
  }catch(e){}

  // naive healing: if error messages reference CORS or connection refused, propose a CORS patch to servers
  const proposals = [];
  for (const a of alerts){
    if (!a.error) continue;
    const e = String(a.error).toLowerCase();
    if (e.includes('cors') || e.includes('access-control')){
      const patch = `// add permissive cors for dev\napp.use((req,res,next)=>{ const o=req.headers.origin||req.headers.host; if (o && (o.includes('localhost')||o.includes('127.0.0.1'))) res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS'); res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization'); if (req.method==='OPTIONS') return res.sendStatus(204); next(); });\n`;
      const diff = god.proposePatch('tools/ml_server.cjs', patch);
      proposals.push({ reason: a.error, diff });
    }
    if (e.includes('connection refused')){
      // propose SPA static server start in tools/static_dist_server.cjs or ensure server ports; write a small note patch
      const patch = `// ensure static server is available for preview; see tools/static_dist_server.cjs\n`;
      const diff = god.proposePatch('tools/static_dist_server.cjs', patch);
      proposals.push({ reason: a.error, diff });
    }
  }

  const outPath = path.join(out, `alerts_${Date.now()}.json`);
  fs.writeFileSync(outPath, JSON.stringify({ alerts, proposals }, null, 2));

  // auto-apply if enabled (dangerous — only run when explicitly allowed via env)
  if (process.env.NANOBOT_AUTO_APPLY === '1'){
    for (const p of proposals){
      try{
        // reopen diff and apply as naive write: this is a best-effort, the diff contains raw content in our stubs
        const diffText = fs.readFileSync(p.diff,'utf8');
        // for safety we write to the top of the target file if present
        const target = p.diff.includes('ml_server.cjs') ? 'tools/ml_server.cjs' : 'tools/static_dist_server.cjs';
        if (fs.existsSync(target)){
          const old = fs.readFileSync(target,'utf8');
          const nw = diffText + '\n' + old;
          god.applyPatch(target, nw);
        }
      }catch(e){}
    }
  }

  return outPath;
}

module.exports = { sniffAndHeal };

if (require.main === module) {
  // run immediately and print artifact path
  try{
    const out = sniffAndHeal();
    console.log('ml_monster: wrote', out);
    process.exit(0);
  }catch(e){
    console.error('ml_monster error', e && e.message);
    process.exit(2);
  }
}
