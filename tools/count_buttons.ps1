# Count Button/<button/onClick and list listening TCP ports with process names
$root = 'N:\Downloads\HYDN_AI'
$exts = @('.ts', '.tsx', '.js', '.jsx', '.html')
$files = Get-ChildItem -Path $root -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $exts -contains $_.Extension.ToLower() }
$paths = $files | ForEach-Object { $_.FullName }
$countButton = 0
$countbutton = 0
$countOnClick = 0
if ($paths -and $paths.Count -gt 0) {
    $countButton = (Select-String -Path $paths -Pattern '<Button' -SimpleMatch -ErrorAction SilentlyContinue | Measure-Object).Count
    $countbutton = (Select-String -Path $paths -Pattern '<button' -SimpleMatch -ErrorAction SilentlyContinue | Measure-Object).Count
    $countOnClick = (Select-String -Path $paths -Pattern 'onClick=' -SimpleMatch -ErrorAction SilentlyContinue | Measure-Object).Count
}
$ports = Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
$procMap = @{}
foreach ($p in $ports) {
    if (-not $procMap.ContainsKey($p.OwningProcess)) {
        $pr = Get-Process -Id $p.OwningProcess -ErrorAction SilentlyContinue
        $procMap[$p.OwningProcess] = if ($pr) { $pr.ProcessName } else { '(unknown)' }
    }
}
$processesArray = @()
foreach ($kv in $procMap.GetEnumerator()) {
    $processesArray += [PSCustomObject]@{ pid = [int]$kv.Key; name = [string]$kv.Value }
}

$out = [PSCustomObject]@{
    Button = $countButton
    nativeButton = $countbutton
    onClick = $countOnClick
    ports = $ports
    processes = $processesArray
}

$out | ConvertTo-Json -Depth 5
