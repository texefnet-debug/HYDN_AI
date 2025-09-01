// tools/god/skills/react_component.cjs
const fs = require('fs')
const path = require('path')

function pascalCase(str){
  return String(str||'').replace(/[-_\s]+(.)?/g, (_,c)=>c?c.toUpperCase():'').replace(/^(.)/, (m)=>m.toUpperCase())
}

function kebabCase(str){
  return String(str||'').replace(/([a-z])([A-Z])/g,'$1-$2').replace(/\s+/g,'-').toLowerCase()
}

function run(params, ctx){
  const name = pascalCase(params.name || 'SampleComponent')
  const fileBase = kebabCase(name)
  const destDir = path.resolve(process.cwd(), 'src', 'components')
  const dest = path.join(destDir, `${fileBase}.tsx`)
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true })
  const code = `import React from 'react'\n\nexport function ${name}({ className }: { className?: string }){\n  return (\n    <div className={['rounded-md border border-white/10 p-4', className].filter(Boolean).join(' ')}>${name}</div>\n  )\n}\n\nexport default ${name}\n`
  fs.writeFileSync(dest, code, 'utf8')
  return { created: dest, name }
}

module.exports = { run }

