$ErrorActionPreference = "Stop"

# Install an official Sneat.app CLI release without a language toolchain.
# SNEAT_INSTALL_DIR may override the default per-user destination.
# SNEAT_VERSION may pin a release tag such as v0.8.0.
$Repo = "https://github.com/sneat-co/sneat-cli"
$InstallDir = if ($env:SNEAT_INSTALL_DIR) {
    $env:SNEAT_INSTALL_DIR
} else {
    Join-Path ([Environment]::GetFolderPath([Environment+SpecialFolder]::LocalApplicationData)) "Sneat\bin"
}
$Version = $env:SNEAT_VERSION
$WorkDir = $null
$DestinationTemp = $null

function Fail([string]$Message) {
    throw "sneat install: $Message"
}

try {
    $Architecture = if ($env:PROCESSOR_ARCHITEW6432) {
        $env:PROCESSOR_ARCHITEW6432
    } else {
        $env:PROCESSOR_ARCHITECTURE
    }
    if ($Architecture -notin @("AMD64", "x86_64")) {
        Fail "unsupported Windows architecture: $Architecture (the current release supports amd64)"
    }
    Write-Host "  ➜  Detected platform: Windows ($Architecture)" -ForegroundColor Cyan

    if (-not $Version) {
        Write-Host "  ➜  Resolving latest Sneat CLI release..." -ForegroundColor Cyan
        try {
            $Release = Invoke-RestMethod -Uri "https://api.github.com/repos/sneat-co/sneat-cli/releases/latest"
            $Version = $Release.tag_name
        } catch {
            Fail "could not resolve the latest release: $($_.Exception.Message)"
        }
    }
    if ($Version -notmatch '^v[0-9]') {
        Fail "release version must be a tag such as v0.8.0"
    }
    Write-Host "  ➜  Selected version: $Version" -ForegroundColor Cyan

    $AssetVersion = $Version.Substring(1)
    $Archive = "sneat_${AssetVersion}_windows_amd64.zip"
    $ReleaseUrl = "$Repo/releases/download/$Version"
    $WorkDir = Join-Path ([IO.Path]::GetTempPath()) ("sneat-install." + [Guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $WorkDir | Out-Null
    $ChecksumsPath = Join-Path $WorkDir "checksums.txt"
    $ArchivePath = Join-Path $WorkDir $Archive

    Write-Host "  ➜  Downloading $Archive and checksums..." -ForegroundColor Cyan
    try {
        Invoke-WebRequest -Uri "$ReleaseUrl/checksums.txt" -OutFile $ChecksumsPath
        Invoke-WebRequest -Uri "$ReleaseUrl/$Archive" -OutFile $ArchivePath
    } catch {
        Fail "could not download $Archive and its checksums: $($_.Exception.Message)"
    }

    Write-Host "  ➜  Verifying SHA-256 checksum against official release manifest..." -ForegroundColor Cyan
    $EscapedArchive = [Regex]::Escape($Archive)
    $ChecksumLine = Get-Content $ChecksumsPath | Where-Object { $_ -match "^([0-9a-fA-F]{64})\s+\*?$EscapedArchive$" } | Select-Object -First 1
    if (-not $ChecksumLine) {
        Fail "$Archive is missing from checksums.txt"
    }
    $Expected = ([Regex]::Match($ChecksumLine, '^([0-9a-fA-F]{64})')).Groups[1].Value.ToLowerInvariant()
    $Actual = (Get-FileHash -Algorithm SHA256 -Path $ArchivePath).Hash.ToLowerInvariant()
    if ($Actual -ne $Expected) {
        Fail "SHA-256 checksum verification failed"
    }
    Write-Host "  ➜  Checksum verified ($Actual)" -ForegroundColor Green

    $Expanded = Join-Path $WorkDir "expanded"
    Expand-Archive -Path $ArchivePath -DestinationPath $Expanded
    $Executable = Join-Path $Expanded "sneat.exe"
    if (-not (Test-Path -LiteralPath $Executable -PathType Leaf)) {
        Fail "release archive does not contain sneat.exe"
    }

    New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
    $Destination = Join-Path $InstallDir "sneat.exe"
    $DestinationTemp = Join-Path $InstallDir ".sneat.install.$PID.exe"
    Copy-Item -LiteralPath $Executable -Destination $DestinationTemp
    Move-Item -LiteralPath $DestinationTemp -Destination $Destination -Force
    $DestinationTemp = $null

    Write-Host ""
    Write-Host "  ✓  Installed sneat $Version at $Destination" -ForegroundColor Green
    $PathEntries = $env:PATH -split ';'
    if ($InstallDir -notin $PathEntries) {
        Write-Host ""
        Write-Host "  !  Add the Sneat.app CLI to PATH for this PowerShell session:" -ForegroundColor Yellow
        Write-Host "     `$env:PATH = `"$InstallDir;`$env:PATH`"" -ForegroundColor White
    }
    Write-Host ""
    Write-Host "  To get started:" -ForegroundColor White
    Write-Host "    sneat --help" -ForegroundColor Cyan
    Write-Host "    sneat chat" -ForegroundColor Cyan
    Write-Host "    sneat context --space <space-id>" -ForegroundColor Cyan
    Write-Host "    sneat action list" -ForegroundColor Cyan
} finally {
    if ($DestinationTemp -and (Test-Path -LiteralPath $DestinationTemp)) {
        Remove-Item -LiteralPath $DestinationTemp -Force
    }
    if ($WorkDir -and (Test-Path -LiteralPath $WorkDir)) {
        Remove-Item -LiteralPath $WorkDir -Recurse -Force
    }
}
