# Build Script for Zarzadca Suite
# Usage: .\scripts\build.ps1 [-WithUpdater]

param(
    [switch]$WithUpdater
)

$ErrorActionPreference = "Stop"

$RootDir = Join-Path $PSScriptRoot ".."
$KeyFile = Join-Path $RootDir "src-tauri\.tauri\keys\zarzadca-suite.key"

Push-Location $RootDir

try {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Zarzadca Suite - Production Build    " -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""

    # Check if building with updater
    if ($WithUpdater) {
        Write-Host "Building WITH updater support..." -ForegroundColor Yellow

        # Check for signing key
        if (-not (Test-Path $KeyFile)) {
            Write-Host "ERROR: Signing key not found at: $KeyFile" -ForegroundColor Red
            Write-Host "Run .\scripts\generate-keys.ps1 first to generate keys." -ForegroundColor Red
            exit 1
        }

        # Check for environment variables
        if (-not $env:TAURI_SIGNING_PRIVATE_KEY) {
            Write-Host "Reading private key from file..."
            $env:TAURI_SIGNING_PRIVATE_KEY = Get-Content $KeyFile -Raw
        }

        if (-not $env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD) {
            Write-Host "WARNING: TAURI_SIGNING_PRIVATE_KEY_PASSWORD not set." -ForegroundColor Yellow
            Write-Host "You will be prompted for the password during build."
        }
    } else {
        Write-Host "Building WITHOUT updater support..." -ForegroundColor Yellow
        Write-Host "(Use -WithUpdater flag to enable auto-updates)" -ForegroundColor Gray
    }

    Write-Host ""
    Write-Host "Step 1: Installing dependencies..." -ForegroundColor Green
    npm install

    Write-Host ""
    Write-Host "Step 2: Building frontend..." -ForegroundColor Green
    npm run build

    Write-Host ""
    Write-Host "Step 3: Building Tauri application..." -ForegroundColor Green

    if ($WithUpdater) {
        npx tauri build
    } else {
        # Build without updater by temporarily modifying config
        npx tauri build --no-bundle
        npx tauri build --bundles nsis,msi
    }

    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  Build completed successfully!        " -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""

    $BundleDir = Join-Path $RootDir "src-tauri\target\release\bundle"
    Write-Host "Installers location: $BundleDir"
    Write-Host ""

    # List generated installers
    if (Test-Path $BundleDir) {
        Write-Host "Generated installers:" -ForegroundColor Cyan
        Get-ChildItem -Path $BundleDir -Recurse -Include "*.exe","*.msi" | ForEach-Object {
            Write-Host "  - $($_.FullName)"
        }
    }

} finally {
    Pop-Location
}
