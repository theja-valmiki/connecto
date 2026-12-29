function Find-DualConnectSignTool {
    $sdk = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'
    $tool = Get-ChildItem "$sdk\*\x64\signtool.exe" -File |
        Where-Object { $_.Directory.Parent.Name -match '^\d+(\.\d+){3}$' } |
        Sort-Object { [version]$_.Directory.Parent.Name } -Descending | Select-Object -First 1
    if (!$tool) { throw 'Install Windows SDK x64 signing tools.' }
    $tool.FullName
}

function Get-DualConnectArtifact([string]$Path) {
    $file = Get-Item -LiteralPath $Path -ErrorAction Stop
    if (!$file.Length -or $file.Name -notmatch '^(dualconnect\.exe|DualConnect_[0-9a-z.-]+_x64(-setup\.exe|_en-US\.msi))$' -or
        ($file.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Expected a regular DualConnect EXE or MSI at $Path"
    }
    $file
}
