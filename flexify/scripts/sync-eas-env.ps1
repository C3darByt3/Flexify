# Syncs EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY from flexify/.env
# into Expo EAS Cloud Environment Variables for `production` and `preview` builds.
#
# Prerequisites (run once in flexify/):
#   1. npx.cmd eas-cli login
#   2. npx.cmd eas-cli init

$ErrorActionPreference = "Stop"
$projectDir = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectDir ".env"

if (-not (Test-Path $envFile)) {
  Write-Error "Could not find .env file at $envFile"
  exit 1
}

$easCmd = "$env:APPDATA\npm\eas.cmd"
if (-not (Test-Path $easCmd)) {
  $easCmd = "npx.cmd"
  $easPrefix = @("eas-cli")
} else {
  $easPrefix = @()
}

$vars = @{}
foreach ($line in Get-Content $envFile) {
  if ($line -match '^\s*(EXPO_PUBLIC_[A-Z0-9_]+)\s*=\s*(.+)$') {
    $key = $matches[1].Trim()
    $val = $matches[2].Trim().Trim('"').Trim("'")
    $vars[$key] = $val
  }
}

foreach ($required in @("EXPO_PUBLIC_SUPABASE_URL", "EXPO_PUBLIC_SUPABASE_KEY")) {
  if (-not $vars.ContainsKey($required) -or [string]::IsNullOrWhiteSpace($vars[$required])) {
    Write-Error "Missing $required in $envFile"
    exit 1
  }
}

Push-Location $projectDir
try {
  foreach ($environment in @("production", "preview")) {
    foreach ($entry in $vars.GetEnumerator()) {
      Write-Host "Uploading $($entry.Key) to EAS ($environment)..." -ForegroundColor Cyan
      & $easCmd @easPrefix env:create `
        --scope project `
        --name $entry.Key `
        --value $entry.Value `
        --environment $environment `
        --visibility plaintext `
        --force `
        --non-interactive
      if ($LASTEXITCODE -ne 0) {
        throw "Failed to upload $($entry.Key) to EAS ($environment). Make sure you ran 'npx.cmd eas-cli login' and 'npx.cmd eas-cli init' first."
      }
    }
  }
  Write-Host "All EXPO_PUBLIC_* variables synced to EAS production & preview environments!" -ForegroundColor Green
} finally {
  Pop-Location
}
