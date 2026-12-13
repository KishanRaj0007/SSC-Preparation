# One-click start: database + web app (http://localhost:3000).
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
& (Join-Path $PSScriptRoot "db.ps1") start
Write-Host "Starting the app at http://localhost:3000 (Ctrl+C to stop; the database keeps running)."
npm run dev
