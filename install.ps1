$arch = $env:PROCESSOR_ARCHITECTURE
if ($arch -eq "ARM64") {
    $binary = "MaltCordInstaller-windows-arm64-cli.exe"
} else {
    $binary = "MaltCordInstaller-windows-amd64.exe"
}

$url = "https://github.com/maltsoup/MaltCord/releases/latest/download/$binary"
$outfile = Join-Path $env:TEMP $binary

Write-Output "Downloading $binary..."
Invoke-WebRequest -Uri $url -OutFile $outfile

Start-Process -Wait -NoNewWindow -FilePath $outfile

Remove-Item -Force $outfile
