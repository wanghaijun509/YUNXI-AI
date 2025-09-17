# Test IntelliJ IDEA Restart Auto-startup
# This script simulates IntelliJ IDEA restart to test auto-startup functionality

param(
    [string]$Action = "test",
    [int]$WaitSeconds = 30
)

$ErrorActionPreference = "Continue"
$ProjectRoot = $PSScriptRoot

function Write-Status {
    param([string]$Message, [string]$Color = "White")
    $timestamp = Get-Date -Format "HH:mm:ss"
    Write-Host "[$timestamp] $Message" -ForegroundColor $Color
}

function Write-Header {
    param([string]$Title)
    Write-Host ""
    Write-Host "=" * 60 -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Green
    Write-Host "=" * 60 -ForegroundColor Cyan
    Write-Host ""
}

function Test-IntelliJRunning {
    try {
        $processes = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
        return $processes.Count -gt 0
    } catch {
        return $false
    }
}

function Test-FrontendRunning {
    try {
        $connection = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
        return $connection.Count -gt 0
    } catch {
        return $false
    }
}

function Stop-IntelliJIDEA {
    Write-Status "Stopping IntelliJ IDEA..." "Yellow"
    
    try {
        $ideaProcesses = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
        if ($ideaProcesses) {
            foreach ($process in $ideaProcesses) {
                Write-Status "Stopping IntelliJ IDEA process (PID: $($process.Id))" "Yellow"
                $process.CloseMainWindow()
                Start-Sleep -Seconds 3
                
                if (-not $process.HasExited) {
                    Write-Status "Force stopping IntelliJ IDEA process" "Yellow"
                    Stop-Process -Id $process.Id -Force
                }
            }
            Write-Status "IntelliJ IDEA stopped" "Green"
            return $true
        } else {
            Write-Status "IntelliJ IDEA is not running" "Yellow"
            return $false
        }
    } catch {
        Write-Status "Error stopping IntelliJ IDEA: $($_.Exception.Message)" "Red"
        return $false
    }
}

function Stop-FrontendServer {
    Write-Status "Stopping frontend server..." "Yellow"
    
    try {
        # Stop all node processes
        $nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
        if ($nodeProcesses) {
            foreach ($process in $nodeProcesses) {
                Write-Status "Stopping Node.js process (PID: $($process.Id))" "Yellow"
                Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            }
        }
        
        # Kill any process using port 3000
        $portConnection = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
        if ($portConnection) {
            $pid = $portConnection[0].OwningProcess
            Write-Status "Stopping process using port 3000 (PID: $pid)" "Yellow"
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        }
        
        Write-Status "Frontend server stopped" "Green"
        return $true
    } catch {
        Write-Status "Error stopping frontend server: $($_.Exception.Message)" "Red"
        return $false
    }
}

function Start-IntelliJIDEA {
    Write-Status "Starting IntelliJ IDEA..." "Yellow"
    
    try {
        # Common IntelliJ IDEA installation paths
        $ideaPaths = @(
            "C:\Program Files\JetBrains\IntelliJ IDEA 2024.2.4\bin\idea64.exe",
            "C:\Program Files\JetBrains\IntelliJ IDEA 2024.2\bin\idea64.exe",
            "C:\Program Files\JetBrains\IntelliJ IDEA 2024.1\bin\idea64.exe",
            "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.2.4\bin\idea64.exe",
            "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.2\bin\idea64.exe"
        )
        
        $ideaPath = $null
        foreach ($path in $ideaPaths) {
            if (Test-Path $path) {
                $ideaPath = $path
                break
            }
        }
        
        if ($ideaPath) {
            Write-Status "Found IntelliJ IDEA at: $ideaPath" "Green"
            Start-Process -FilePath $ideaPath -ArgumentList $ProjectRoot -WindowStyle Normal
            Write-Status "IntelliJ IDEA startup command executed" "Green"
            return $true
        } else {
            Write-Status "IntelliJ IDEA installation not found in common paths" "Red"
            Write-Status "Please start IntelliJ IDEA manually" "Yellow"
            return $false
        }
    } catch {
        Write-Status "Error starting IntelliJ IDEA: $($_.Exception.Message)" "Red"
        return $false
    }
}

function Wait-ForIntelliJStartup {
    param([int]$MaxWaitSeconds = 60)
    
    Write-Status "Waiting for IntelliJ IDEA to start (max $MaxWaitSeconds seconds)..." "Yellow"
    
    $waited = 0
    while ($waited -lt $MaxWaitSeconds) {
        if (Test-IntelliJRunning) {
            Write-Status "IntelliJ IDEA is now running!" "Green"
            return $true
        }
        
        Start-Sleep -Seconds 2
        $waited += 2
        
        if ($waited % 10 -eq 0) {
            Write-Status "Still waiting... ($waited/$MaxWaitSeconds seconds)" "Gray"
        }
    }
    
    Write-Status "Timeout waiting for IntelliJ IDEA to start" "Red"
    return $false
}

function Wait-ForFrontendAutoStart {
    param([int]$MaxWaitSeconds = 60)
    
    Write-Status "Waiting for frontend server to auto-start (max $MaxWaitSeconds seconds)..." "Yellow"
    
    $waited = 0
    while ($waited -lt $MaxWaitSeconds) {
        if (Test-FrontendRunning) {
            Write-Status "Frontend server is now running!" "Green"
            return $true
        }
        
        Start-Sleep -Seconds 2
        $waited += 2
        
        if ($waited % 10 -eq 0) {
            Write-Status "Still waiting for auto-start... ($waited/$MaxWaitSeconds seconds)" "Gray"
        }
    }
    
    Write-Status "Frontend server did not auto-start within $MaxWaitSeconds seconds" "Red"
    return $false
}

function Test-AutoStartupComplete {
    Write-Header "Complete IntelliJ IDEA Restart Auto-startup Test"
    
    # Step 1: Record initial state
    Write-Status "Step 1: Recording initial state..." "Cyan"
    $initialIdeaRunning = Test-IntelliJRunning
    $initialFrontendRunning = Test-FrontendRunning
    
    Write-Status "Initial IntelliJ IDEA state: $(if ($initialIdeaRunning) { 'Running' } else { 'Not running' })" "White"
    Write-Status "Initial frontend state: $(if ($initialFrontendRunning) { 'Running' } else { 'Not running' })" "White"
    
    # Step 2: Stop everything
    Write-Status "Step 2: Stopping all services..." "Cyan"
    Stop-FrontendServer
    Stop-IntelliJIDEA
    
    Start-Sleep -Seconds 5
    
    # Step 3: Verify everything is stopped
    Write-Status "Step 3: Verifying services are stopped..." "Cyan"
    $ideaStopped = -not (Test-IntelliJRunning)
    $frontendStopped = -not (Test-FrontendRunning)
    
    Write-Status "IntelliJ IDEA stopped: $ideaStopped" "White"
    Write-Status "Frontend server stopped: $frontendStopped" "White"
    
    if (-not $ideaStopped -or -not $frontendStopped) {
        Write-Status "Warning: Not all services were stopped properly" "Yellow"
    }
    
    # Step 4: Start IntelliJ IDEA
    Write-Status "Step 4: Starting IntelliJ IDEA..." "Cyan"
    $ideaStarted = Start-IntelliJIDEA
    
    if (-not $ideaStarted) {
        Write-Status "Failed to start IntelliJ IDEA automatically" "Red"
        Write-Status "Please start IntelliJ IDEA manually and press Enter to continue..." "Yellow"
        Read-Host
    }
    
    # Step 5: Wait for IntelliJ IDEA to be fully running
    Write-Status "Step 5: Waiting for IntelliJ IDEA to be fully loaded..." "Cyan"
    $ideaRunning = Wait-ForIntelliJStartup -MaxWaitSeconds 60
    
    if (-not $ideaRunning) {
        Write-Status "IntelliJ IDEA did not start within timeout" "Red"
        return $false
    }
    
    # Step 6: Wait for auto-startup system to detect and start frontend
    Write-Status "Step 6: Testing auto-startup system..." "Cyan"
    $frontendAutoStarted = Wait-ForFrontendAutoStart -MaxWaitSeconds $WaitSeconds
    
    # Step 7: Final verification
    Write-Status "Step 7: Final verification..." "Cyan"
    $finalIdeaRunning = Test-IntelliJRunning
    $finalFrontendRunning = Test-FrontendRunning
    
    Write-Header "Test Results"
    
    Write-Status "IntelliJ IDEA Status: $(if ($finalIdeaRunning) { 'Running' } else { 'Not Running' })" $(if ($finalIdeaRunning) { "Green" } else { "Red" })
    Write-Status "Frontend Server Status: $(if ($finalFrontendRunning) { 'Running' } else { 'Not Running' })" $(if ($finalFrontendRunning) { "Green" } else { "Red" })
    Write-Status "Auto-startup Test: $(if ($frontendAutoStarted) { 'PASSED' } else { 'FAILED' })" $(if ($frontendAutoStarted) { "Green" } else { "Red" })
    
    if ($finalFrontendRunning) {
        Write-Status "Frontend URL: http://localhost:3000" "Yellow"
    }
    
    return $frontendAutoStarted
}

function Test-MonitoringSystem {
    Write-Header "Testing Monitoring System Components"
    
    # Check Windows Task Scheduler
    try {
        $task = Get-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -ErrorAction SilentlyContinue
        if ($task) {
            Write-Status "Windows Task Scheduler: $($task.State)" "Green"
        } else {
            Write-Status "Windows Task Scheduler: Not found" "Red"
        }
    } catch {
        Write-Status "Windows Task Scheduler: Error checking" "Red"
    }
    
    # Check Registry entry
    try {
        $regEntry = Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run" -Name "YunxiAI-Monitor" -ErrorAction SilentlyContinue
        if ($regEntry) {
            Write-Status "Registry Auto-start: Configured" "Green"
        } else {
            Write-Status "Registry Auto-start: Not found" "Red"
        }
    } catch {
        Write-Status "Registry Auto-start: Error checking" "Red"
    }
    
    # Check Startup folder shortcut
    $startupFolder = [Environment]::GetFolderPath("Startup")
    $shortcutPath = Join-Path $startupFolder "YunxiAI-Monitor.lnk"
    if (Test-Path $shortcutPath) {
        Write-Status "Startup Folder Shortcut: Exists" "Green"
    } else {
        Write-Status "Startup Folder Shortcut: Not found" "Red"
    }
    
    # Check monitor script
    $monitorScript = Join-Path $ProjectRoot "intellij-monitor-background.ps1"
    if (Test-Path $monitorScript) {
        Write-Status "Monitor Script: Exists" "Green"
    } else {
        Write-Status "Monitor Script: Not found" "Red"
    }
    
    # Check IntelliJ IDEA run configuration
    $runConfigFile = Join-Path $ProjectRoot ".idea\runConfigurations\Start_Frontend_Server.xml"
    if (Test-Path $runConfigFile) {
        Write-Status "IntelliJ Run Configuration: Exists" "Green"
    } else {
        Write-Status "IntelliJ Run Configuration: Not found" "Red"
    }
}

# Main execution
switch ($Action.ToLower()) {
    "test" {
        Test-AutoStartupComplete
    }
    
    "monitor" {
        Test-MonitoringSystem
    }
    
    "quick" {
        Write-Header "Quick Auto-startup Test"
        
        $ideaRunning = Test-IntelliJRunning
        $frontendRunning = Test-FrontendRunning
        
        Write-Status "IntelliJ IDEA: $(if ($ideaRunning) { 'Running' } else { 'Not Running' })" $(if ($ideaRunning) { "Green" } else { "Red" })
        Write-Status "Frontend Server: $(if ($frontendRunning) { 'Running' } else { 'Not Running' })" $(if ($frontendRunning) { "Green" } else { "Red" })
        
        if ($ideaRunning -and -not $frontendRunning) {
            Write-Status "IntelliJ IDEA is running but frontend is not - this indicates auto-startup failure" "Red"
        } elseif ($ideaRunning -and $frontendRunning) {
            Write-Status "Both IntelliJ IDEA and frontend are running - auto-startup working" "Green"
        }
    }
    
    default {
        Write-Host "IntelliJ IDEA Restart Auto-startup Test

Usage: .\test-intellij-restart.ps1 [-Action <action>] [-WaitSeconds <seconds>]

Actions:
  test      Complete restart and auto-startup test
  monitor   Test monitoring system components
  quick     Quick status check

Examples:
  .\test-intellij-restart.ps1 -Action test
  .\test-intellij-restart.ps1 -Action test -WaitSeconds 60
  .\test-intellij-restart.ps1 -Action quick" -ForegroundColor Yellow
    }
}
