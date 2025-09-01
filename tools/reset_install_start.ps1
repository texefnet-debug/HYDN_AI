$ErrorActionPreference = 'Stop'

# Stop any process listening on port 8080
$portOwner = (Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue).OwningProcess
if ($portOwner) {
  try { Stop-Process -Id $portOwner -Force -ErrorAction Stop; Write-Output "stopped:$portOwner" } catch { Write-Output "stop-failed:$portOwner" }
} else { Write-Output "no-listener" }

# Move to project root
Set-Location 'N:\Downloads\HYDN_AI'

# Remove node_modules and lockfile
if (Test-Path .\node_modules) { Remove-Item -LiteralPath .\node_modules -Recurse -Force; Write-Output "removed node_modules" } else { Write-Output "no node_modules" }
if (Test-Path .\package-lock.json) { Remove-Item .\package-lock.json -Force; Write-Output "removed package-lock.json" } else { Write-Output "no package-lock" }

# Install dependencies
Write-Output "running npm install (this may take a few minutes)..."
npm install --no-audit --no-fund
$exit = $LASTEXITCODE
Write-Output "npm_exit:$exit"
if ($exit -ne 0) { Write-Output "npm install failed"; exit $exit }

# Start the static server in background
$p = Start-Process -FilePath 'node' -ArgumentList 'N:\Downloads\HYDN_AI\static_server.cjs' -PassThru -WindowStyle Hidden
Write-Output "started:$($p.Id)"
Start-Sleep -Seconds 1

# Report listener
$listener = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | Select-Object LocalAddress,LocalPort,OwningProcess
if ($listener) { $listener | ConvertTo-Json -Compress } else { Write-Output "no-listener-after-start" }
