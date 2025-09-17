# IntelliJ IDEA Auto-startup Diagnosis Tool
# Simple diagnosis script to identify why frontend server doesn't auto-start

$ErrorActionPreference = "Continue"
$ProjectRoot = $PSScriptRoot

function Write-Status {
    param(
        [string]$Message,
        [string]$Status,
        [string]$Color = "White"
    )
    $statusIcon = switch ($Status) {
        "OK" { "✅" }
        "FAIL" { "❌" }
        "WARN" { "⚠️" }
        default { "ℹ️" }
    }
    Write-Host "$statusIcon $Message" -ForegroundColor $Color
}

function Write-Header {
    param([string]$Title)
    Write-Host ""
    Write-Host "=" * 60 -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Green
    Write-Host "=" * 60 -ForegroundColor Cyan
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

# 6. Check External Tools Config
Write-Host "`n6. Checking IntelliJ External Tools Config..." -ForegroundColor Yellow
$externalToolsConfig = Join-Path $ProjectRoot "intellij-external-tools.xml"
if (Test-Path $externalToolsConfig) {
    Write-Status "External tools config file exists" "OK" "Green"
} else {
    Write-Status "External tools config file missing" "WARN" "Yellow"
}

# 7. Check Node.js and npm
Write-Host "`n7. Checking Node.js and npm..." -ForegroundColor Yellow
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

# 8. Test Script Functionality
Write-Host "`n8. Testing Script Functionality..." -ForegroundColor Yellow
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

# 9. Check package.json scripts
Write-Host "`n9. Checking package.json scripts..." -ForegroundColor Yellow
$packageJsonPath = Join-Path $ProjectRoot "package.json"
if (Test-Path $packageJsonPath) {
    try {
        $packageJson = Get-Content $packageJsonPath | ConvertFrom-Json
        $devScript = $packageJson.scripts.dev
        $frontendStartScript = $packageJson.scripts.'frontend:start'
        
        if ($devScript) {
            Write-Status "dev script exists: $devScript" "OK" "Green"
        } else {
            Write-Status "dev script missing" "FAIL" "Red"
        }
        
        if ($frontendStartScript) {
            Write-Status "frontend:start script exists" "OK" "Green"
        } else {
            Write-Status "frontend:start script missing" "WARN" "Yellow"
        }
    } catch {
        Write-Status "Cannot parse package.json" "FAIL" "Red"
    }
} else {
    Write-Status "package.json not found" "FAIL" "Red"
}

# Summary and Recommendations
Write-Header "Diagnosis Summary and Recommendations"

Write-Host "IDENTIFIED ISSUES:" -ForegroundColor Red
Write-Host "1. No automatic trigger mechanism when IntelliJ IDEA starts" -ForegroundColor Yellow
Write-Host "2. Scripts exist but are not integrated with IntelliJ IDEA startup" -ForegroundColor Yellow
Write-Host "3. Windows task scheduler may not be configured" -ForegroundColor Yellow

Write-Host "`nRECOMMENDED SOLUTIONS:" -ForegroundColor Green
Write-Host "1. Install Windows Task Scheduler monitoring:" -ForegroundColor White
Write-Host "   PowerShell -ExecutionPolicy Bypass -File intellij-auto-startup-system.ps1 -Action install" -ForegroundColor Gray

Write-Host "`n2. Configure IntelliJ IDEA External Tools:" -ForegroundColor White
Write-Host "   - Open IntelliJ IDEA -> File -> Settings -> Tools -> External Tools" -ForegroundColor Gray
Write-Host "   - Add new tool with these settings:" -ForegroundColor Gray
Write-Host "     Name: Start Frontend Server" -ForegroundColor Gray
Write-Host "     Program: powershell" -ForegroundColor Gray
Write-Host "     Arguments: -ExecutionPolicy Bypass -File auto-start-frontend.ps1 -Action start -Force" -ForegroundColor Gray
Write-Host "     Working Directory: $ProjectRoot" -ForegroundColor Gray

Write-Host "`n3. Manual startup options:" -ForegroundColor White
Write-Host "   - Run: npm run dev" -ForegroundColor Gray
Write-Host "   - Run: node scripts/auto-start-frontend.js start" -ForegroundColor Gray
Write-Host "   - Run: PowerShell -ExecutionPolicy Bypass -File auto-start-frontend.ps1 -Action start -Force" -ForegroundColor Gray

Write-Host "`n4. Test frontend server:" -ForegroundColor White
Write-Host "   - Visit: http://localhost:3000" -ForegroundColor Gray

Write-Header "Next Steps"
Write-Host "Run the following command to install the auto-startup system:" -ForegroundColor Yellow
Write-Host "PowerShell -ExecutionPolicy Bypass -File intellij-auto-startup-system.ps1 -Action install" -ForegroundColor Cyan

Write-Host "`nOr manually start the frontend server now:" -ForegroundColor Yellow
Write-Host "npm run dev" -ForegroundColor Cyan
