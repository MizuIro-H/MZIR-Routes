param([switch]$Rollback)
$ErrorActionPreference='Stop'
if (Get-Process -Name 'Clash Party','mihomo-party' -ErrorAction SilentlyContinue) {
  throw 'Exit Clash Party from the tray first.'
}
$root=Join-Path $env:APPDATA 'mihomo-party'
$file=Join-Path $root 'override.yaml'
$id='personalroutes-base-v02'
$dest=Join-Path $root "override\$id.js"
$utf=[Text.UTF8Encoding]::new($false)
$raw=[IO.File]::ReadAllText($file)
$pattern='(?m)^  - id: personalroutes-base-v02[ \t]*\r?\n(?:    [^\r\n]*\r?\n)*'
if($Rollback){
  if($raw -notmatch $pattern){throw 'No v0.2 entry found. Disable it in the UI if imported manually.'}
  $next=[regex]::Replace($raw,$pattern,'')
} else {
  if($raw.Contains($id) -or (Test-Path -LiteralPath $dest)){throw 'Already installed or same ID in use.'}
  $smart=$raw.IndexOf('  - id: smart-core-override')
  $uu=$raw.IndexOf('  - id: personalroutes-windows-uu')
  if($smart -lt 0 -or $uu -le $smart -or !(Test-Path -LiteralPath (Join-Path $root 'override\personalroutes-windows-uu.js'))){
    throw 'Unexpected override layout. Use manual installation in README.md.'
  }
  $entry=@"
  - id: $id
    name: PersonalRoutes Base 0.2
    type: local
    ext: js
    global: true
    updated: $([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())
"@
  $next=$raw.Insert($uu,$entry+"`r`n")
}
$stamp=Get-Date -Format 'yyyyMMdd-HHmmss-fff'
$backup="$file.$stamp.bak"
$temp="$file.$stamp.tmp"
[IO.File]::WriteAllText($temp,$next,$utf)
if(!$Rollback){[IO.File]::Copy((Join-Path $PSScriptRoot 'PersonalRoutes.js'),$dest)}
[IO.File]::Replace($temp,$file,$backup)
if($Rollback -and (Test-Path -LiteralPath $dest)){[IO.File]::Move($dest,"$dest.$stamp.bak")}
Write-Host "Backup: $backup"
Write-Host 'Done. Start Clash Party in Rule mode.'
