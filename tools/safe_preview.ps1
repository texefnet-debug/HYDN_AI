# tools/safe_preview.ps1
# Sanitizes DEBUG-like environment variables that may contain URLs
# (which can break path-to-regexp at module init) and then starts the
# project's production preview server.

Write-Host 'tools/safe_preview.ps1: current DEBUG-like env vars (before):'
Get-ChildItem Env:DEBUG -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "  $($_.Name)=$($_.Value)" }
Get-ChildItem Env:DEBUG* -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "  $($_.Name)=$($_.Value)" }
Write-Host 'tools/safe_preview.ps1: URL-like env vars (before):'
Get-ChildItem Env: | Where-Object { $_.Value -match 'https?://|git.new' } | ForEach-Object { Write-Host "  $($_.Name)=$($_.Value)" }

Write-Host 'tools/safe_preview.ps1: sanitizing environment...'
try { Remove-Item Env:DEBUG -ErrorAction SilentlyContinue } catch {}
try { Get-ChildItem Env:DEBUG* -ErrorAction SilentlyContinue | ForEach-Object { Remove-Item ("Env:$($_.Name)") -ErrorAction SilentlyContinue } } catch {}
try { Remove-Item Env:DEBUG_URL -ErrorAction SilentlyContinue } catch {}

Write-Host 'tools/safe_preview.ps1: current DEBUG-like env vars (after):'
Get-ChildItem Env:DEBUG -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "  $($_.Name)=$($_.Value)" }
Get-ChildItem Env:DEBUG* -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "  $($_.Name)=$($_.Value)" }
Write-Host 'tools/safe_preview.ps1: URL-like env vars (after):'
Get-ChildItem Env: | Where-Object { $_.Value -match 'https?://|git.new' } | ForEach-Object { Write-Host "  $($_.Name)=$($_.Value)" }

Write-Host 'tools/safe_preview.ps1: starting node server.cjs'
$repoRoot = Resolve-Path -Path (Join-Path -Path (Split-Path -Parent $MyInvocation.MyCommand.Definition) -ChildPath '..')
$serverCanon = Join-Path -Path $repoRoot -ChildPath 'server.cjs'

if (-not (Test-Path $serverCanon)) {
    Write-Error 'No server.cjs found.'
    exit 1
}

# Quick verification in a child node to show inherited env var values (diagnostic)
Write-Host 'tools/safe_preview.ps1: diagnostic - node sees:'
& node -e "console.log('child process DEBUG=', process.env.DEBUG); console.log('child process DEBUG_URL=', process.env.DEBUG_URL); Object.keys(process.env).filter(k=>/DEBUG/i.test(k)).forEach(k=>console.log(k+':',process.env[k]));"

# Start node with the sanitized environment and preload instrumentation
& node -r "$(Join-Path $repoRoot 'tools\preload.cjs')" $serverCanon
