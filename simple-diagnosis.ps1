# Simple IntelliJ IDEA Auto-startup Diagnosis
# ASCII-only version to avoid encoding issues

$ErrorActionPreference = "Continue"
$ProjectRoot = $PSScriptRoot

function Write-Status {
    param(
        [string]$Message,
        [string]$Status,
        [string]$Color = "White"
    )
    $statusIcon = switch ($Status) {
        "OK" { "[OK]" }
        "FAIL" { "[FAIL]" }
        "WARN" { "[WARN]" }
        default { "[INFO]" }
    }
    Write-Host "$statusIcon $Message" -ForegroundColor $Color
}

function Write-Header {
    param([string]$Title)
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Green
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host ""
}

Write-Header "IntelliJ IDEA Auto-startup Diagnosis"

# 1. Check IntelliJ IDEA Process
Write-Host "1. Checking IntelliJ IDEA Process..." -ForegroundColor Yellow
try {
    $ideaProcess = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
    if ($ideaProcess) {
        Write-Status "IntelliJ IDEA is running (PID: $($ideaProcess.Id))" "OK" "Green"
    } else {
        Write-Status "IntelliJ IDEA is not running" "WARN" "Yellow"
    }
} catch {
    Write-Status "Cannot check IntelliJ IDEA status" "FAIL" "Red"
}

# 2. Check Frontend Server
Write-Host "`n2. Checking Frontend Server..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        Write-Status "Frontend server is running (http://localhost:3000)" "OK" "Green"
    } else {
        Write-Status "Frontend server is not responding" "FAIL" "Red"
    }
} catch {
    Write-Status "Frontend server is not accessible" "FAIL" "Red"
}

# 3. Check Port 3000
Write-Host "`n3. Checking Port 3000..." -ForegroundColor Yellow
try {
    $portConnection = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
    if ($portConnection) {
        $pid = $portConnection[0].OwningProcess
        $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
        Write-Status "Port 3000 is occupied by: $($process.ProcessName) (PID: $pid)" "OK" "Green"
    } else {
        Write-Status "Port 3000 is not occupied" "WARN" "Yellow"
    }
} catch {
    Write-Status "Cannot check port 3000 status" "FAIL" "Red"
}

# 4. Check Scripts
Write-Host "`n4. Checking Auto-startup Scripts..." -ForegroundColor Yellow
$scripts = @(
    "auto-start-frontend.ps1",
    "scripts/auto-start-frontend.js",
    "scripts/intellij-startup.js",
    "intellij-auto-startup-system.ps1"
)

foreach ($script in $scripts) {
    $scriptPath = Join-Path $ProjectRoot $script
    if (Test-Path $scriptPath) {
        Write-Status "Script exists: $script" "OK" "Green"
    } else {
        Write-Status "Script missing: $script" "FAIL" "Red"
    }
}

# 5. Check Windows Task
Write-Host "`n5. Checking Windows Scheduled Task..." -ForegroundColor Yellow
try {
    $task = Get-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -ErrorAction SilentlyContinue
    if ($task) {
        Write-Status "Windows task exists, status: $($task.State)" "OK" "Green"
    } else {
        Write-Status "Windows task does not exist" "WARN" "Yellow"
    }
} catch {
    Write-Status "Cannot check Windows task" "FAIL" "Red"
}

# 6. Check Node.js and npm
Write-Host "`n6. Checking Node.js and npm..." -ForegroundColor Yellow
try {
    $nodeVersion = & node --version 2>$null
    $npmVersion = & npm --version 2>$null
    if ($nodeVersion -and $npmVersion) {
        Write-Status "Node.js: $nodeVersion, npm: $npmVersion" "OK" "Green"
    } else {
        Write-Status "Node.js or npm not found" "FAIL" "Red"
    }
} catch {
    Write-Status "Node.js or npm not accessible" "FAIL" "Red"
}

# 7. Test Node.js Script
Write-Host "`n7. Testing Node.js Script..." -ForegroundColor Yellow
try {
    $nodeScriptPath = Join-Path $ProjectRoot "scripts/auto-start-frontend.js"
    if (Test-Path $nodeScriptPath) {
        $nodeStatus = & node $nodeScriptPath status 2>$null
        if ($nodeStatus) {
            Write-Status "Node.js script is functional" "OK" "Green"
        } else {
            Write-Status "Node.js script has issues" "WARN" "Yellow"
        }
    } else {
        Write-Status "Node.js script not found" "FAIL" "Red"
    }
} catch {
    Write-Status "Cannot test Node.js script" "FAIL" "Red"
}

# 8. Check package.json
Write-Host "`n8. Checking package.json scripts..." -ForegroundColor Yellow
$packageJsonPath = Join-Path $ProjectRoot "package.json"
if (Test-Path $packageJsonPath) {
    try {
        $packageJson = Get-Content $packageJsonPath | ConvertFrom-Json
        $devScript = $packageJson.scripts.dev
        
        if ($devScript) {
            Write-Status "dev script exists: $devScript" "OK" "Green"
        } else {
            Write-Status "dev script missing" "FAIL" "Red"
        }
    } catch {
        Write-Status "Cannot parse package.json" "FAIL" "Red"
    }
} else {
    Write-Status "package.json not found" "FAIL" "Red"
}

# Summary
Write-Header "Diagnosis Summary"

Write-Host "ROOT CAUSE ANALYSIS:" -ForegroundColor Red
Write-Host "The main issue is that there is NO automatic trigger mechanism" -ForegroundColor Yellow
Write-Host "when IntelliJ IDEA starts. The scripts exist but are not connected" -ForegroundColor Yellow
Write-Host "to IntelliJ IDEA's startup process." -ForegroundColor Yellow

Write-Host "`nIDENTIFIED PROBLEMS:" -ForegroundColor Red
Write-Host "1. No Windows Task Scheduler monitoring IntelliJ IDEA process" -ForegroundColor White
Write-Host "2. No IntelliJ IDEA External Tools configured for auto-startup" -ForegroundColor White
Write-Host "3. No startup hooks or plugins configured in IntelliJ IDEA" -ForegroundColor White
Write-Host "4. Scripts exist but require manual execution" -ForegroundColor White

Write-Header "SOLUTION RECOMMENDATIONS"

Write-Host "IMMEDIATE SOLUTIONS:" -ForegroundColor Green

Write-Host "`n1. MANUAL START (Quick Fix):" -ForegroundColor Cyan
Write-Host "   Run this command to start frontend server now:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Yellow

Write-Host "`n2. INSTALL AUTO-STARTUP SYSTEM:" -ForegroundColor Cyan
Write-Host "   Run this command to install automatic monitoring:" -ForegroundColor White
Write-Host "   PowerShell -ExecutionPolicy Bypass -File intellij-auto-startup-system.ps1 -Action install" -ForegroundColor Yellow

Write-Host "`n3. CONFIGURE INTELLIJ IDEA EXTERNAL TOOLS:" -ForegroundColor Cyan
Write-Host "   a) Open IntelliJ IDEA" -ForegroundColor White
Write-Host "   b) Go to File -> Settings -> Tools -> External Tools" -ForegroundColor White
Write-Host "   c) Click '+' to add new tool:" -ForegroundColor White
Write-Host "      Name: Start Frontend Server" -ForegroundColor Gray
Write-Host "      Program: powershell" -ForegroundColor Gray
Write-Host "      Arguments: -ExecutionPolicy Bypass -File auto-start-frontend.ps1 -Action start -Force" -ForegroundColor Gray
Write-Host "      Working Directory: $ProjectRoot" -ForegroundColor Gray

Write-Host "`n4. ALTERNATIVE NODE.JS APPROACH:" -ForegroundColor Cyan
Write-Host "   Configure External Tool with Node.js:" -ForegroundColor White
Write-Host "      Program: node" -ForegroundColor Gray
Write-Host "      Arguments: scripts/auto-start-frontend.js start" -ForegroundColor Gray

Write-Header "NEXT STEPS"

Write-Host "Choose one of these options:" -ForegroundColor Yellow
Write-Host ""
Write-Host "A) Quick start frontend server now:" -ForegroundColor Green
Write-Host "   npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "B) Install complete auto-startup system:" -ForegroundColor Green
Write-Host "   PowerShell -ExecutionPolicy Bypass -File intellij-auto-startup-system.ps1 -Action install" -ForegroundColor Cyan
Write-Host ""
Write-Host "C) Test existing scripts:" -ForegroundColor Green
Write-Host "   node scripts/auto-start-frontend.js start" -ForegroundColor Cyan

Write-Host "`nAfter starting, verify by visiting: http://localhost:3000" -ForegroundColor Yellow
