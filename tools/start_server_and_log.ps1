<#
Start helper: stops node processes, launches server.cjs with stdout/stderr redirected to server.log, and prints status + tail.
Run: pwsh -NoProfile -ExecutionPolicy Bypass -File tools\start_server_and_log.ps1
#>
$root = 'N:\Downloads\HYDN_AI'
Write-Host "Stopping any node processes..."
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 200
$log = Join-Path $root 'server.log'
if (Test-Path $log) {
  Write-Host "Removing existing log: $log"
  Remove-Item $log -Force -ErrorAction SilentlyContinue
}
Write-Host "Starting server via cmd.exe with redirected output to: $log"
# Build the cmd.exe argument (use double quotes around paths)
$serverPath = Join-Path $root 'server.cjs'
$qServer = '"' + $serverPath + '"'
$qLog = '"' + $log + '"'
$nodeCmd = "node $qServer > $qLog 2>&1"
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', $nodeCmd -WorkingDirectory $root -NoNewWindow
Start-Sleep -Seconds 1
Write-Host 'Current node processes:'
Get-Process -Name node -ErrorAction SilentlyContinue | Select-Object Id,ProcessName,StartTime | Format-Table -AutoSize
Write-Host 'Netstat for :8080'
netstat -ano | Select-String ':8080' | ForEach-Object { Write-Host $_ }
Write-Host '--- Last 200 lines of server.log ---'
if (Test-Path $log) { Get-Content $log -Tail 200 } else { Write-Host 'Log not found' }
Write-Host '--- HTTP GET http://localhost:8080 ---'
Try {
  $r = Invoke-WebRequest -Uri 'http://localhost:8080' -UseBasicParsing -TimeoutSec 5
  Write-Host 'Status:' $r.StatusCode
  $content = $r.Content
  if ($content.Length -gt 400) { $content = $content.Substring(0,400) + '... [truncated]' }
  Write-Host 'Body preview:'
  Write-Host $content
} Catch {
  Write-Host 'Request failed:' $_.Exception.Message
}
