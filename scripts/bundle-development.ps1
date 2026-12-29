# Repackage only reviewed Tauri templates from the pinned release workflow.
[CmdletBinding()]
param([Parameter(Mandatory)][string]$Build,[Parameter(Mandatory)][string]$Version)
$ErrorActionPreference='Stop'
$tools = "$env:LOCALAPPDATA\tauri"
$wix = "$tools\WixTools-3.14.1"
$old = (Get-Content "$Build/build-root.txt" -Raw).Trim()
$source = (Get-Content "$Build/tauri-root.txt" -Raw).Trim()
$local = (Resolve-Path "$PSScriptRoot/../src-tauri").Path
$nsisPath = "$Build\nsis\x64\installer.nsi"
$wxsPath = "$Build\wix\x64\main.wxs"
$nsis = [IO.File]::ReadAllText($nsisPath).Replace($old,$Build).Replace($source,$local)
$wxs = [IO.File]::ReadAllText($wxsPath).Replace($old,$Build).Replace($source,$local)
if (!$nsis.Contains('!define MAINBINARYSRCPATH "'+$Build+'\dualconnect.exe"') -or
    !$wxs.Contains('Source="'+$Build+'\dualconnect.exe"')) { throw 'Unexpected Tauri application path.' }
$nsis = $nsis.Replace("$Build\dualconnect.exe","$Build\nsis-app\dualconnect.exe")
$nsis = [regex]::Replace($nsis,'(?im)^!addplugindir "[^"]+\\NSIS-plugins\\([^"]+)"',{
    param($m)
    '!addplugindir "' + $tools + '\NSIS-plugins\' + $m.Groups[1].Value + '"'
})
[IO.File]::WriteAllText($nsisPath,$nsis,[Text.Encoding]::Unicode)
[IO.File]::WriteAllText($wxsPath,$wxs,[Text.Encoding]::UTF8)
New-Item -ItemType Directory "$Build/bundle/nsis","$Build/bundle/msi" | Out-Null
Push-Location "$Build/nsis/x64"
try {
    & "$tools\NSIS-3.13\makensis.exe" /V2 installer.nsi
    if ($LASTEXITCODE) { throw 'NSIS compilation failed.' }
    Copy-Item -LiteralPath nsis-output.exe -Destination "$Build/bundle/nsis/DualConnect_${Version}_x64-setup.exe"
} finally { Pop-Location }
Push-Location "$Build/wix/x64"
try {
    $extensions = @('-ext',"$wix\WixUIExtension.dll",'-ext',"$wix\WixUtilExtension.dll")
    & "$wix\candle.exe" -nologo -arch x64 @extensions -out dev.wixobj main.wxs
    if ($LASTEXITCODE) { throw 'WiX compilation failed.' }
    & "$wix\light.exe" -nologo -sval @extensions -cultures:en-us -loc locale.wxl -out "$Build/bundle/msi/DualConnect_${Version}_x64_en-US.msi" dev.wixobj
    if ($LASTEXITCODE) { throw 'WiX linking failed.' }
} finally { Pop-Location }
