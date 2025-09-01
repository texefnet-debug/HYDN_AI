// tools/god/skills/express_route.cjs
const path = require('path')

function run(params, ctx){
  const file = params.file || 'tools/dev_servers/generator_server.cjs'
  const route = params.route || '/healthz'
  const handler = params.handler || `res.json({ ok:true, service:'custom', ts: Date.now() })`
  const marker = `/* GOD_ROUTE ${route} */`
  const text = `\n// ${marker}\nif (app && app.get) app.get('${route}', (req,res)=>{ ${handler} })\n`
  const res = ctx.helpers.ensureTextInFile(file, marker, text, 'append')
  return { file, route, result: res }
}

module.exports = { run }

