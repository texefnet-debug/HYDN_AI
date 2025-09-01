// small launcher that clears DEBUG env var and starts server.cjs
delete process.env.DEBUG
require('./server.cjs')
