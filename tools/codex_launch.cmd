@echo off
setlocal
rem Set session env for Codex CLI
set "CODEX_APPROVALS=never"
set "CODEX_FS=danger-full-access"
set "CODEX_NETWORK=enabled"

rem Move to repo root (parent of tools\)
cd /d "%~dp0.."

rem Launch Codex, forwarding any extra args
codex %*
endlocal
