# Local PostgreSQL helper for this project (Windows).
#   powershell -ExecutionPolicy Bypass -File scripts\db.ps1 <action> [options]
#
#   start | stop | status
#   backup                                  upload a dump straight to Google Drive (only the newest is kept there,
#                                           nothing is saved on this PC). If Drive database backup is not switched
#                                           on in Settings, it makes a local dump instead, as with -Local
#   backup  -Local [-Keep 14]               dump the database to backups\ and keep the newest N dumps there
#   backup  -CopyTo <folder> [-Keep 14]     as -Local, plus a copy of the dump + picture files in <folder>
#                                           (for example a OneDrive folder)
#   restore <file.dump>                     replace the ssc database with a dump (asks for confirmation)
#   verify  [<file.dump>]                   restore a dump into a scratch database, compare row counts
#                                           with the live database, then drop the scratch database
#   schedule [-At 21:00] [-CopyTo <folder>] create/replace the daily Windows task "SSC Prep daily backup"
#   unschedule                              remove that task
param(
  [Parameter(Position = 0)][string]$Action = "status",
  [Parameter(Position = 1)][string]$File,
  [int]$Keep = 14,
  [string]$CopyTo,
  [string]$At = "21:00",
  [switch]$Local,
  [switch]$Yes
)
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$bin = (Get-ChildItem "C:\Program Files\PostgreSQL\*\bin" -Directory | Sort-Object FullName -Descending | Select-Object -First 1).FullName
if (-not $bin) { throw "PostgreSQL is not installed (expected C:\Program Files\PostgreSQL\<version>\bin)." }
$data = Join-Path $root ".localdb\data"
$log = Join-Path $root ".localdb\pg.log"
$backups = Join-Path $root "backups"
$port = 5433
$taskName = "SSC Prep daily backup"

function Test-Running { & "$bin\pg_ctl.exe" -D $data status *> $null; return $LASTEXITCODE -eq 0 }
# pg_ctl runs in its own hidden window: the database server must not inherit this console or any pipe the caller
# set up (e.g. "db.ps1 start | Out-Null" or npm capturing output), or the caller would wait for ever.
function Start-Db {
  $p = Start-Process -FilePath "$bin\pg_ctl.exe" -ArgumentList @("-D", "`"$data`"", "-o", "`"-p $port`"", "-l", "`"$log`"", "-w", "start") `
    -WindowStyle Hidden -PassThru
  $null = $p.Handle  # needed for ExitCode in Windows PowerShell 5.1
  $p.WaitForExit()   # waits for pg_ctl only (it exits once the server accepts connections), not for the server
  if ($p.ExitCode -ne 0 -or -not (Test-Running)) { throw "Could not start the database (see .localdb\pg.log)." }
}
function Invoke-Psql([string]$db, [string]$sql) {
  $out = & "$bin\psql.exe" -h localhost -p $port -U postgres -d $db -At -c $sql
  if ($LASTEXITCODE -ne 0) { throw "psql failed: $sql" }
  return $out
}
function Get-Counts([string]$db) {
  # One query, no double quotes (Windows PowerShell strips them from native-command arguments).
  $sql = "SELECT tablename, (xpath('/row/c/text()', query_to_xml(format('SELECT count(*) AS c FROM %I.%I', schemaname, tablename), false, true, '')))[1]::text FROM pg_tables WHERE schemaname='public' ORDER BY tablename"
  $result = [ordered]@{}
  foreach ($line in (Invoke-Psql $db $sql)) { $row = $line -split '\|'; $result[$row[0]] = [int64]$row[1] }
  return $result
}

switch ($Action) {
  "start" {
    if (Test-Running) { Write-Host "Database already running on port $port."; break }
    Start-Db; Write-Host "Database started on port $port."
  }
  "stop" { if (Test-Running) { & "$bin\pg_ctl.exe" -D $data -m fast -w stop } else { Write-Host "Database is not running." } }
  "status" { & "$bin\pg_ctl.exe" -D $data status }

  "backup" {
    $startedHere = $false
    if (-not (Test-Running)) { Start-Db; $startedHere = $true }
    try {
      $envFile = Join-Path $root ".env"
      if (-not $Local -and -not $CopyTo -and (Test-Path $envFile) -and (Select-String -Path $envFile -Pattern '^\s*GOOGLE_CLIENT_ID\s*=\s*"?[^"\s]+' -Quiet)) {
        Push-Location $root
        try { & npx.cmd tsx --env-file=.env -r ./scripts/server-only-stub.cjs scripts/drive-backup.ts } finally { Pop-Location }
        if ($LASTEXITCODE -eq 0) { break }
        # Not replaced by a local file: Drive still has the previous backup and Settings shows the reason.
        if ($LASTEXITCODE -ne 2) { throw "Google Drive backup failed: Settings -> Backup shows the reason. The previous backup in Drive was kept." }
        Write-Host "Google Drive database backup is not switched on: saving a dump on this PC instead."
      }
      New-Item -ItemType Directory -Force $backups | Out-Null
      $out = Join-Path $backups ("ssc-" + (Get-Date -Format "yyyyMMdd-HHmm") + ".dump")
      & "$bin\pg_dump.exe" -h localhost -p $port -U postgres -Fc -f $out ssc
      if ($LASTEXITCODE -ne 0) { if (Test-Path $out) { Remove-Item $out }; throw "pg_dump failed." }
      Write-Host ("Backup written to {0} ({1:N1} MB)" -f $out, ((Get-Item $out).Length / 1MB))
    } finally {
      if ($startedHere) { & "$bin\pg_ctl.exe" -D $data -m fast -w stop | Out-Null }
    }
    # Keep only the newest $Keep dumps.
    Get-ChildItem $backups -Filter "ssc-*.dump" | Sort-Object Name -Descending | Select-Object -Skip $Keep |
      ForEach-Object { Remove-Item $_.FullName; Write-Host "Removed old backup $($_.Name)" }
    if ($CopyTo) {
      $destDumps = Join-Path $CopyTo "backups"; $destStorage = Join-Path $CopyTo "storage"
      New-Item -ItemType Directory -Force $destDumps | Out-Null
      Copy-Item $out $destDumps
      Get-ChildItem $destDumps -Filter "ssc-*.dump" | Sort-Object Name -Descending | Select-Object -Skip $Keep | Remove-Item
      # Picture files: copy new or changed files only; never deletes anything at the destination.
      & robocopy (Join-Path $root ".localdb\storage") $destStorage /E /XO /R:2 /W:2 /NFL /NDL /NJH /NJS /NP | Out-Null
      if ($LASTEXITCODE -ge 8) { throw "Copying picture files to $destStorage failed (robocopy code $LASTEXITCODE)." }
      Write-Host "Copied the dump and picture files to $CopyTo"
    }
  }

  "restore" {
    if (-not $File) { throw "Usage: db.ps1 restore <path-to-.dump>" }
    if (-not $Yes) {
      $answer = Read-Host "This REPLACES everything in the ssc database with $File. Type YES to continue"
      if ($answer -ne "YES") { Write-Host "Cancelled."; break }
    }
    if (-not (Test-Running)) { Start-Db }
    & "$bin\pg_restore.exe" -h localhost -p $port -U postgres -d ssc --clean --if-exists --no-owner $File
    if ($LASTEXITCODE -ne 0) { throw "pg_restore reported errors." }
    Write-Host "Restored $File into ssc."
  }

  "verify" {
    if (-not $File) { $File = (Get-ChildItem $backups -Filter "ssc-*.dump" | Sort-Object Name -Descending | Select-Object -First 1).FullName }
    if (-not $File) { throw "No backup in $backups. Download the newest one from Google Drive and run: db.ps1 verify <file.dump>" }
    if (-not (Test-Running)) { Start-Db }
    $scratch = "ssc_restore_check"
    Invoke-Psql "postgres" "DROP DATABASE IF EXISTS $scratch" | Out-Null
    Invoke-Psql "postgres" "CREATE DATABASE $scratch" | Out-Null
    try {
      & "$bin\pg_restore.exe" -h localhost -p $port -U postgres -d $scratch --no-owner $File
      if ($LASTEXITCODE -ne 0) { throw "pg_restore reported errors." }
      $live = Get-Counts "ssc"; $restored = Get-Counts $scratch
      $rows = foreach ($t in $live.Keys) {
        [pscustomobject]@{ Table = $t; Live = $live[$t]; Restored = $restored[$t]; Same = ($live[$t] -eq $restored[$t]) }
      }
      $rows | Format-Table -AutoSize | Out-String | Write-Host
      $missing = @($live.Keys | Where-Object { -not $restored.Contains($_) })
      $diff = @($rows | Where-Object { -not $_.Same })
      if ($missing.Count -eq 0 -and $diff.Count -eq 0) { Write-Host "OK: $File restores completely (all $($live.Count) tables match)." }
      else { Write-Host "Differences found in: $(($diff.Table + $missing) -join ', '). Rows added after the backup was made also show up here." }
    } finally {
      Invoke-Psql "postgres" "DROP DATABASE IF EXISTS $scratch" | Out-Null
    }
  }

  "schedule" {
    # db-hidden.vbs runs this script without any window, so closing one cannot stop the backup half-way.
    $arg = "//B //Nologo `"$(Join-Path $PSScriptRoot 'db-hidden.vbs')`" backup -Keep $Keep"
    if ($CopyTo) { $arg += " -CopyTo `"$CopyTo`"" }
    $taskAction = New-ScheduledTaskAction -Execute "wscript.exe" -Argument $arg -WorkingDirectory $root
    $trigger = New-ScheduledTaskTrigger -Daily -At $At
    # StartWhenAvailable: if the PC was off at that time, run as soon as it is on again.
    $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 1)
    Register-ScheduledTask -TaskName $taskName -Action $taskAction -Trigger $trigger -Settings $settings `
      -Description "Daily backup of the SSC Prep database to Google Drive (or to $backups if Drive backup is off)" -Force | Out-Null
    Write-Host "Scheduled '$taskName' daily at $At$(if ($CopyTo) { ", copying to $CopyTo" })."
  }
  "unschedule" { Unregister-ScheduledTask -TaskName $taskName -Confirm:$false; Write-Host "Removed '$taskName'." }

  default { throw "Unknown action '$Action'. Use start, stop, status, backup, restore, verify, schedule or unschedule." }
}
