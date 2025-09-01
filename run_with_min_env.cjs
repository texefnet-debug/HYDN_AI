const { spawn } = require('child_process')
const env = {
  PATH: process.env.PATH,
  SystemRoot: process.env.SystemRoot,
  PORT: process.env.PORT || '8080',
  NODE_ENV: process.env.NODE_ENV || 'development'
}
console.log('Spawning server with minimal env:', Object.keys(env))
const p = spawn(process.execPath, ['server.cjs'], { stdio: 'inherit', env })
p.on('exit', code => process.exit(code))
