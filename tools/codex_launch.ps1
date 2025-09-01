Param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$ArgsPassThru
)

$ErrorActionPreference = 'Stop'

# Set session env for Codex CLI
$env:CODEX_APPROVALS = 'never'
$env:CODEX_FS = 'danger-full-access'
$env:CODEX_NETWORK = 'enabled'

# Move to repo root (parent of tools/)
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

# Launch Codex, forwarding any extra args
codex @ArgsPassThru
