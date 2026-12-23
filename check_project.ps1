
$ErrorActionPreference = "Continue"

$Root = $PSScriptRoot
$Results = @()

function Add-Result($Name, $Passed, $Details) {
    $script:Results += [PSCustomObject]@{
        Check = $Name
        Status = if ($Passed) { "PASS" } else { "FAIL" }
        Details = $Details
    }
    if ($Passed) {
        Write-Host "[PASS] $Name - $Details" -ForegroundColor Green
    } else {
        Write-Host "[FAIL] $Name - $Details" -ForegroundColor Red
    }
}

Write-Host "`n========== FRAGMETRICS AUDIT ==========" -ForegroundColor Cyan
Write-Host "Project: $Root`n"

# 1. Git
if (Test-Path (Join-Path $Root ".git")) {
    $git = git -C $Root status --short 2>&1
    if ($LASTEXITCODE -eq 0) {
        Add-Result "Git repository" $true "Repository found"
        if ($git) {
            Add-Result "Git working tree" $false "There are uncommitted changes"
        } else {
            Add-Result "Git working tree" $true "Working tree clean"
        }
    } else {
        Add-Result "Git repository" $false "$git"
    }
} else {
    Add-Result "Git repository" $false ".git folder not found"
}

# 2. Frontend build
$Frontend = Join-Path $Root "frontend"
if (Test-Path (Join-Path $Frontend "package.json")) {
    Push-Location $Frontend
    npm.cmd run build
    $ok = ($LASTEXITCODE -eq 0)
    Pop-Location
    Add-Result "Frontend build" $ok "npm run build"
} else {
    Add-Result "Frontend build" $false "frontend/package.json not found"
}

# 3. Backend tests
$Backend = Join-Path $Root "backend"
if (Test-Path $Backend) {
    Push-Location $Root
    python -m pytest backend/tests -q
    $ok = ($LASTEXITCODE -eq 0)
    Pop-Location
    Add-Result "Backend tests" $ok "pytest backend/tests"
} else {
    Add-Result "Backend tests" $false "backend folder not found"
}

# 4. Backend application files
$MainFile = Join-Path $Root "backend\app\main.py"
Add-Result "Backend entry point" (Test-Path $MainFile) "backend/app/main.py"

# 5. Alembic migration configuration
$AlembicFile = Join-Path $Root "alembic.ini"
if (-not (Test-Path $AlembicFile)) {
    $AlembicFile = Join-Path $Backend "alembic.ini"
}
Add-Result "Alembic configuration" (Test-Path $AlembicFile) "Alembic config file"

# 6. Environment example
$EnvExample = (Test-Path (Join-Path $Root ".env.example")) -or
              (Test-Path (Join-Path $Backend ".env.example"))
Add-Result "Environment template" $EnvExample ".env.example"

# 7. README
Add-Result "README" (Test-Path (Join-Path $Root "README.md")) "README.md"

# Report
Write-Host "`n========== AUDIT SUMMARY ==========" -ForegroundColor Cyan
$Results | Format-Table -AutoSize

$Passed = @($Results | Where-Object Status -eq "PASS").Count
$Failed = @($Results | Where-Object Status -eq "FAIL").Count

Write-Host "Passed: $Passed" -ForegroundColor Green
Write-Host "Failed: $Failed" -ForegroundColor Red

$ReportPath = Join-Path $Root "audit_report.txt"
$Results | Format-Table -AutoSize | Out-String | Set-Content $ReportPath
Write-Host "`nReport saved: $ReportPath" -ForegroundColor Yellow
Write-Host "========== AUDIT FINISHED ==========`n" -ForegroundColor Cyan
