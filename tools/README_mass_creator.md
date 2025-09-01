# mass_creator

Use `mass_creator.ps1` to create many files and folders from a manifest JSON.

Quick start:

1. Copy `tools/mass_manifest.example.json` to `tools/mass_manifest.json` and edit paths.
2. Dry-run to preview changes:

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\tools\mass_creator.ps1 -Manifest .\tools\mass_manifest.json -DryRun
```

3. Create files for real (use -Overwrite if you want to replace existing files):

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\tools\mass_creator.ps1 -Manifest .\tools\mass_manifest.json -Overwrite
```

Notes:
- Paths are created relative to the repo root. The script will refuse to create files outside the repo.
- Default templates include small header content for `ps1`, `py`, `md`, and `js`.
- Use `-DryRun` to be safe.
