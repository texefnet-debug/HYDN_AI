// Lightweight reader for .codexrc.json to drive tooling behavior
const fs = require('fs')
const path = require('path')

function readJsonSafe(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8')
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

const root = process.cwd()
const cfgPath = path.join(root, '.codexrc.json')
const cfg = readJsonSafe(cfgPath)

const envFast = typeof process.env.CODEX_FAST_MODE !== 'undefined'
  ? (process.env.CODEX_FAST_MODE === '1' || process.env.CODEX_FAST_MODE === 'true')
  : undefined
const envSkip = typeof process.env.CODEX_SKIP_VALIDATIONS !== 'undefined'
  ? (process.env.CODEX_SKIP_VALIDATIONS === '1' || process.env.CODEX_SKIP_VALIDATIONS === 'true')
  : undefined

const prefs = {
  fastMode: envFast ?? !!cfg.fastMode,
  minimalPreambles: !!cfg.minimalPreambles,
  batchEdits: !!cfg.batchEdits,
  skipValidationsByDefault: envSkip ?? !!cfg.skipValidationsByDefault,
  autoApprove: !!cfg.autoApprove,
}

module.exports = {
  prefs,
}
