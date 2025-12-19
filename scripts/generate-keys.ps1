# Generate Tauri Updater Signing Keys
# Run this script to generate keys for signing updates
# Usage: .\scripts\generate-keys.ps1

$ErrorActionPreference = "Stop"

$KeysDir = Join-Path $PSScriptRoot "..\src-tauri\.tauri\keys"
$KeyFile = Join-Path $KeysDir "zarzadca-suite.key"
$PubKeyFile = Join-Path $KeysDir "zarzadca-suite.key.pub"

# Create keys directory if not exists
if (-not (Test-Path $KeysDir)) {
    New-Item -ItemType Directory -Path $KeysDir -Force | Out-Null
    Write-Host "Created keys directory: $KeysDir"
}

# Check if keys already exist
if (Test-Path $KeyFile) {
    Write-Host "Keys already exist at: $KeyFile"
    Write-Host "Delete them first if you want to regenerate."
    exit 0
}

Write-Host "Generating Tauri updater signing keys..."
Write-Host "You will be prompted to enter a password for the private key."
Write-Host ""
Write-Host "IMPORTANT: Remember this password! You'll need it during build."
Write-Host "Set it as TAURI_SIGNING_PRIVATE_KEY_PASSWORD environment variable."
Write-Host ""

# Generate keys
Push-Location (Join-Path $PSScriptRoot "..")
try {
    npx tauri signer generate -w $KeyFile

    if (Test-Path $PubKeyFile) {
        Write-Host ""
        Write-Host "Keys generated successfully!"
        Write-Host ""
        Write-Host "Private key: $KeyFile"
        Write-Host "Public key:  $PubKeyFile"
        Write-Host ""

        # Read and display public key
        $PubKey = Get-Content $PubKeyFile -Raw
        Write-Host "Public key content (add this to tauri.conf.json):"
        Write-Host $PubKey
        Write-Host ""
        Write-Host "Next steps:"
        Write-Host "1. Copy the public key above"
        Write-Host "2. Replace 'UPDATER_PUBKEY_PLACEHOLDER' in src-tauri/tauri.conf.json"
        Write-Host "3. Set environment variables for build:"
        Write-Host "   - TAURI_SIGNING_PRIVATE_KEY = (content of $KeyFile)"
        Write-Host "   - TAURI_SIGNING_PRIVATE_KEY_PASSWORD = (your password)"
    }
} finally {
    Pop-Location
}
