<#
terminal_paste_tester.ps1
Reads `workspace.json` at the repo root and iterates
`terminal.integrated.pasteTestInputs` (if present), printing each
string and attempting safe parses to show common parse errors (JSON,
PowerShell scriptblock). It does NOT execute the strings.

Usage:
  pwsh -NoProfile -ExecutionPolicy Bypass -File ./tools/terminal_paste_tester.ps1
  pwsh -NoProfile -ExecutionPolicy Bypass -File ./tools/terminal_paste_tester.ps1 -Auto -DelaySeconds 1
  pwsh -NoProfile -ExecutionPolicy Bypass -File ./tools/terminal_paste_tester.ps1 -Wait

Options:
  -Auto         Automatically advance through items with a delay.
  -DelaySeconds Seconds between items when -Auto is used (default 1).
  -Wait         Pause after each item and wait for Enter.
#>
param(
    [switch]$Auto,
    [int]$DelaySeconds = 1,
    [switch]$Wait
)

$repoRoot = Split-Path -Parent $PSScriptRoot
$wsPath = Join-Path -Path $repoRoot -ChildPath 'workspace.json'
if (-not (Test-Path $wsPath)) {
    Write-Host "workspace.json not found at $wsPath" -ForegroundColor Yellow
    Write-Host "Falling back to embedded test list." -ForegroundColor Yellow
    $inputs = @(
        'UNMATCHED_QUOTE: "missing end',
        'MISSING_PAREN: func(arg1,',
        'TRAILING_COMMA: [1,2,]',
        'JSON_INJECTION: {"a": }',
        'SHELL_SUBSTITUTION: $(echo test)',
    'BACKTICK_SNIPPET: ``unclosed template',
    "CONTROL_CHARS: \`u0000 \`u0001 \`u0002",
    "MIXED_EOL: Line1`r`nLine2`nLine3",
        'COMMENT_LIKE: /* not a real comment */',
        'ESCAPED_NEWLINE: \n\n\n'
    )
} else {
    try {
        $raw = Get-Content -Raw -Path $wsPath -ErrorAction Stop
        $json = $raw | ConvertFrom-Json -ErrorAction Stop
        if ($json.settings -and $json.settings.'terminal.integrated.pasteTestInputs') {
            $inputs = $json.settings.'terminal.integrated.pasteTestInputs'
        } else {
            Write-Host "No pasteTestInputs found in workspace.json; using fallback list." -ForegroundColor Yellow
            $inputs = @(
                'UNMATCHED_QUOTE: "missing end',
                'MISSING_PAREN: func(arg1,',
                'TRAILING_COMMA: [1,2,]',
                'JSON_INJECTION: {"a": }',
                'SHELL_SUBSTITUTION: $(echo test)'
            )
        }
    } catch {
        Write-Host "Failed to read/parse workspace.json: $_" -ForegroundColor Red
        Write-Host "Using fallback input list." -ForegroundColor Yellow
        $inputs = @('UNMATCHED_QUOTE: "missing end')
    }
}

function Show-Item($i, $s) {
    Write-Host "\n=== Item [$i] ===" -ForegroundColor Cyan
    Write-Host "Raw: " -NoNewline; Write-Host $s -ForegroundColor White

    # Try JSON parse
    try {
        $null = $s | ConvertFrom-Json -ErrorAction Stop
        Write-Host "JSON parse: OK" -ForegroundColor Green
    } catch {
        Write-Host "JSON parse error: $_" -ForegroundColor Red
    }

    # Try to create a PowerShell ScriptBlock to catch syntax errors
    try {
        [ScriptBlock]::Create($s) | Out-Null
        Write-Host "PowerShell scriptblock parse: OK" -ForegroundColor Green
    } catch {
        Write-Host "PowerShell parse error: $_" -ForegroundColor Red
    }

    Write-Host "Paste preview (no execute):" -ForegroundColor Yellow
    Write-Host $s -ForegroundColor Magenta

    if ($Wait) {
        Read-Host -Prompt "Press Enter to continue"
    }
}

$count = 0
foreach ($it in $inputs) {
    $count++
    Show-Item $count $it
    if ($Auto) { Start-Sleep -Seconds $DelaySeconds }
}

Write-Host "\nAll items processed: $count" -ForegroundColor Green
