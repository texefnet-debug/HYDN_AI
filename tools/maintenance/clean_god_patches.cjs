#!/usr/bin/env node
// tools/maintenance/clean_god_patches.cjs
// Remove legacy generic god_patch_* diffs (without __target suffix) and keep the most recent target-aware ones
const fs = require('fs')
const path = require('path')

const TOOLS = path.resolve(__dirname, '..')

function run() {
  const files = fs.readdirSync(TOOLS).filter(f => /^god_patch_.*\.diff$/.test(f))
  const generic = files.filter(f => !/__.+\.diff$/.test(f))
  let removed = 0
  for (const g of generic) {
    try { fs.unlinkSync(path.join(TOOLS, g)); removed++ } catch {}
  }
  console.log('[clean_god_patches] removed', removed, 'legacy diffs')
}

run()

