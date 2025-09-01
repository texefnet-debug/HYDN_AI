$ErrorActionPreference = 'SilentlyContinue'

$root = Invoke-WebRequest -UseBasicParsing http://127.0.0.1:4175/
$ml   = Invoke-WebRequest -UseBasicParsing http://127.0.0.1:9876/health
$gen  = Invoke-WebRequest -UseBasicParsing http://127.0.0.1:9880/
$hook = Invoke-WebRequest -UseBasicParsing http://127.0.0.1:9980/results

$out = @()
$out += "Root: $($root.StatusCode)"
$out += "ML: $($ml.StatusCode)"
$out += "Generator: $($gen.StatusCode)"
$out += "Webhook: $($hook.StatusCode)"
$out += ""
$out += "--- Root snippet ---"
if ($root.Content) {
  $out += $root.Content.Substring(0, [Math]::Min(400, $root.Content.Length))
} else {
  $out += "(no content)"
}

$logPath = "tools\probe_health_output.txt"
$out | Out-File -FilePath $logPath -Encoding utf8
Write-Output "Wrote $logPath"
