# Local PostgreSQL helper for this project (Windows).
#   powershell -ExecutionPolicy Bypass -File scripts\db.ps1 start|stop|status|backup|restore <file>
param([Parameter(Position = 0)][string]$Action = "status", [Parameter(Position = 1)][string]$File)
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$bin = (Get-ChildItem "C:\Program Files\PostgreSQL\*\bin" -Directory | Sort-Object FullName -Descending | Select-Object -First 1).FullName
if (-not $bin) { throw "PostgreSQL is not installed (expected C:\Program Files\PostgreSQL\<version>\bin)." }
$data = Join-Path $root ".localdb\data"
$log = Join-Path $root ".localdb\pg.log"
$port = 5433

function Test-Running { & "$bin\pg_ctl.exe" -D $data status *> $null; return $LASTEXITCODE -eq 0 }

switch ($Action) {
  "start" {
    if (Test-Running) { Write-Host "Database already running on port $port." ; break }
    & "$bin\pg_ctl.exe" -D $data -o "-p $port" -l $log -w start
  }
  "stop" { if (Test-Running) { & "$bin\pg_ctl.exe" -D $data -m fast -w stop } else { Write-Host "Database is not running." } }
  "status" { & "$bin\pg_ctl.exe" -D $data status }
  "backup" {
    $dir = Join-Path $root "backups"; New-Item -ItemType Directory -Force $dir | Out-Null
    $out = Join-Path $dir ("ssc-" + (Get-Date -Format "yyyyMMdd-HHmm") + ".dump")
    & "$bin\pg_dump.exe" -h localhost -p $port -U postgres -Fc -f $out ssc
    Write-Host "Backup written to $out"
  }
  "restore" {
    if (-not $File) { throw "Usage: db.ps1 restore <path-to-.dump>" }
    & "$bin\pg_restore.exe" -h localhost -p $port -U postgres -d ssc --clean --if-exists --no-owner $File
  }
  default { throw "Unknown action '$Action'. Use start, stop, status, backup or restore." }
}
