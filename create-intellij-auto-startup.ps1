# Create IntelliJ IDEA Auto-startup Solution
# This script creates a working auto-startup system for frontend server

param(
    [string]$Action = "install",
    [switch]$Force
)

$ErrorActionPreference = "Stop"
$ProjectRoot = $PSScriptRoot

function Write-Status {
    param([string]$Message, [string]$Color = "White")
    Write-Host $Message -ForegroundColor $Color
}

function Write-Header {
    param([string]$Title)
    Write-Host ""
    Write-Host "=" * 60 -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Green
    Write-Host "=" * 60 -ForegroundColor Cyan
    Write-Host ""
}

# Solution 1: Create Windows Task Scheduler
function Install-WindowsTaskScheduler {
    Write-Header "Installing Windows Task Scheduler Auto-startup"
    
    $taskName = "YunxiAI-IntelliJ-AutoStart"
    $scriptPath = Join-Path $ProjectRoot "intellij-monitor-background.ps1"
    
    # Create background monitoring script
    $monitorScript = @'
# Background IntelliJ IDEA Monitor
$ProjectRoot = "E:\YUNXI_AI"
$LogFile = "$ProjectRoot\logs\auto-startup-monitor.log"

function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] $Message"
    Add-Content -Path $LogFile -Value $logMessage -ErrorAction SilentlyContinue
}

Write-Log "Starting IntelliJ IDEA monitor..."

while ($true) {
    try {
        # Check if IntelliJ IDEA is running
        $ideaProcess = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
        
        # Check if frontend server is running
        $frontendRunning = $false
        try {
            $connection = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
            $frontendRunning = $connection.Count -gt 0
        } catch {}
        
        if ($ideaProcess -and -not $frontendRunning) {
            Write-Log "IntelliJ IDEA detected, starting frontend server..."
            
            Set-Location $ProjectRoot
            Start-Process -FilePath "cmd" -ArgumentList "/c `"C:\Program Files\nodejs\npm.cmd`" run dev" -WindowStyle Hidden
            
            Write-Log "Frontend server startup command executed"
            Start-Sleep -Seconds 30  # Wait before next check
        }
        
        Start-Sleep -Seconds 10  # Check every 10 seconds
        
    } catch {
        Write-Log "Monitor error: $($_.Exception.Message)"
        Start-Sleep -Seconds 5
    }
}
'@
    
    $monitorScript | Out-File -FilePath $scriptPath -Encoding UTF8
    
    # Remove existing task if it exists
    try {
        Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
    } catch {}
    
    # Create new scheduled task
    $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptPath`""
    $trigger = New-ScheduledTaskTrigger -AtStartup
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -RestartCount 3
    $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Highest
    
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description "Yunxi AI Platform - Auto-start frontend when IntelliJ IDEA starts"
    
    Write-Status "Windows Task Scheduler installed successfully!" "Green"
    Write-Status "Task Name: $taskName" "Yellow"
    Write-Status "Monitor Script: $scriptPath" "Yellow"
}

# Solution 2: Create IntelliJ IDEA Startup Task
function Create-IntelliJStartupTask {
    Write-Header "Creating IntelliJ IDEA Startup Task"
    
    # Create .idea directory if it doesn't exist
    $ideaDir = Join-Path $ProjectRoot ".idea"
    if (-not (Test-Path $ideaDir)) {
        New-Item -ItemType Directory -Path $ideaDir -Force | Out-Null
    }
    
    # Create runConfigurations directory
    $runConfigDir = Join-Path $ideaDir "runConfigurations"
    if (-not (Test-Path $runConfigDir)) {
        New-Item -ItemType Directory -Path $runConfigDir -Force | Out-Null
    }
    
    # Create startup task configuration
    $startupTaskConfig = @'
<component name="ProjectRunConfigurationManager">
  <configuration default="false" name="Start Frontend Server" type="ShConfigurationType">
    <option name="SCRIPT_TEXT" value="npm run dev" />
    <option name="INDEPENDENT_SCRIPT_PATH" value="true" />
    <option name="SCRIPT_PATH" value="" />
    <option name="SCRIPT_OPTIONS" value="" />
    <option name="INDEPENDENT_SCRIPT_WORKING_DIRECTORY" value="true" />
    <option name="SCRIPT_WORKING_DIRECTORY" value="$PROJECT_DIR$" />
    <option name="INDEPENDENT_INTERPRETER_PATH" value="true" />
    <option name="INTERPRETER_PATH" value="cmd" />
    <option name="INTERPRETER_OPTIONS" value="/c" />
    <option name="EXECUTE_IN_TERMINAL" value="true" />
    <option name="EXECUTE_SCRIPT_FILE" value="false" />
    <envs />
    <method v="2" />
  </configuration>
</component>
'@
    
    $configFile = Join-Path $runConfigDir "Start_Frontend_Server.xml"
    $startupTaskConfig | Out-File -FilePath $configFile -Encoding UTF8
    
    Write-Status "IntelliJ IDEA startup task created!" "Green"
    Write-Status "Configuration file: $configFile" "Yellow"
}

# Solution 3: Create Registry-based Auto-startup
function Install-RegistryAutoStart {
    Write-Header "Installing Registry-based Auto-startup"
    
    $registryPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
    $entryName = "YunxiAI-Monitor"
    $scriptPath = Join-Path $ProjectRoot "intellij-monitor-background.ps1"
    $command = "powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptPath`""
    
    try {
        Set-ItemProperty -Path $registryPath -Name $entryName -Value $command -Force
        Write-Status "Registry auto-startup installed successfully!" "Green"
        Write-Status "Registry Path: $registryPath" "Yellow"
        Write-Status "Entry Name: $entryName" "Yellow"
    } catch {
        Write-Status "Failed to install registry auto-startup: $($_.Exception.Message)" "Red"
    }
}

# Solution 4: Create Startup Folder Shortcut
function Install-StartupFolderShortcut {
    Write-Header "Installing Startup Folder Shortcut"
    
    $startupFolder = [Environment]::GetFolderPath("Startup")
    $shortcutPath = Join-Path $startupFolder "YunxiAI-Monitor.lnk"
    $scriptPath = Join-Path $ProjectRoot "intellij-monitor-background.ps1"
    
    # Create shortcut using COM object
    $shell = New-Object -ComObject WScript.Shell
    $shortcut = $shell.CreateShortcut($shortcutPath)
    $shortcut.TargetPath = "powershell.exe"
    $shortcut.Arguments = "-ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptPath`""
    $shortcut.WorkingDirectory = $ProjectRoot
    $shortcut.Description = "Yunxi AI Platform Auto-startup Monitor"
    $shortcut.Save()
    
    Write-Status "Startup folder shortcut created!" "Green"
    Write-Status "Shortcut Path: $shortcutPath" "Yellow"
}

# Test the auto-startup system
function Test-AutoStartupSystem {
    Write-Header "Testing Auto-startup System"
    
    # Check if IntelliJ IDEA is running
    $ideaProcess = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
    if ($ideaProcess) {
        Write-Status "IntelliJ IDEA is running (PID: $($ideaProcess.Id))" "Green"
    } else {
        Write-Status "IntelliJ IDEA is not running" "Yellow"
    }
    
    # Check if frontend server is running
    try {
        $connection = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
        if ($connection) {
            Write-Status "Frontend server is running on port 3000" "Green"
        } else {
            Write-Status "Frontend server is not running" "Yellow"
            
            # Try to start it
            Write-Status "Attempting to start frontend server..." "Yellow"
            Start-Process -FilePath "cmd" -ArgumentList "/c `"C:\Program Files\nodejs\npm.cmd`" run dev" -WindowStyle Normal
            Write-Status "Frontend server startup command executed" "Green"
        }
    } catch {
        Write-Status "Cannot check frontend server status" "Red"
    }
    
    # Check scheduled task
    try {
        $task = Get-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -ErrorAction SilentlyContinue
        if ($task) {
            Write-Status "Scheduled task exists, status: $($task.State)" "Green"
        } else {
            Write-Status "Scheduled task does not exist" "Yellow"
        }
    } catch {
        Write-Status "Cannot check scheduled task" "Red"
    }
}

# Uninstall auto-startup system
function Uninstall-AutoStartupSystem {
    Write-Header "Uninstalling Auto-startup System"
    
    # Remove scheduled task
    try {
        Unregister-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -Confirm:$false -ErrorAction SilentlyContinue
        Write-Status "Scheduled task removed" "Green"
    } catch {}
    
    # Remove registry entry
    try {
        Remove-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run" -Name "YunxiAI-Monitor" -ErrorAction SilentlyContinue
        Write-Status "Registry entry removed" "Green"
    } catch {}
    
    # Remove startup folder shortcut
    try {
        $startupFolder = [Environment]::GetFolderPath("Startup")
        $shortcutPath = Join-Path $startupFolder "YunxiAI-Monitor.lnk"
        if (Test-Path $shortcutPath) {
            Remove-Item $shortcutPath -Force
            Write-Status "Startup folder shortcut removed" "Green"
        }
    } catch {}
    
    # Remove monitor script
    try {
        $scriptPath = Join-Path $ProjectRoot "intellij-monitor-background.ps1"
        if (Test-Path $scriptPath) {
            Remove-Item $scriptPath -Force
            Write-Status "Monitor script removed" "Green"
        }
    } catch {}
}

# Main execution
switch ($Action.ToLower()) {
    "install" {
        Write-Header "Installing Complete Auto-startup System"
        Install-WindowsTaskScheduler
        Create-IntelliJStartupTask
        Install-RegistryAutoStart
        Install-StartupFolderShortcut
        
        Write-Header "Installation Complete"
        Write-Status "Multiple auto-startup methods have been installed:" "Green"
        Write-Status "1. Windows Task Scheduler (primary)" "White"
        Write-Status "2. IntelliJ IDEA startup task" "White"
        Write-Status "3. Registry auto-start" "White"
        Write-Status "4. Startup folder shortcut" "White"
        Write-Status ""
        Write-Status "Restart your computer to activate all methods" "Yellow"
        Write-Status "Or restart IntelliJ IDEA to test the system" "Yellow"
    }
    
    "test" {
        Test-AutoStartupSystem
    }
    
    "uninstall" {
        Uninstall-AutoStartupSystem
    }
    
    "start-monitor" {
        Write-Header "Starting Monitor Manually"
        $scriptPath = Join-Path $ProjectRoot "intellij-monitor-background.ps1"
        if (Test-Path $scriptPath) {
            Start-Process -FilePath "powershell" -ArgumentList "-ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptPath`"" -WindowStyle Hidden
            Write-Status "Monitor started in background" "Green"
        } else {
            Write-Status "Monitor script not found. Run 'install' first." "Red"
        }
    }
    
    default {
        Write-Host "Yunxi AI Platform - IntelliJ IDEA Auto-startup Creator

Usage: .\create-intellij-auto-startup.ps1 [-Action <action>] [-Force]

Actions:
  install        Install complete auto-startup system
  test           Test current auto-startup system
  uninstall      Remove auto-startup system
  start-monitor  Start monitor manually

Examples:
  .\create-intellij-auto-startup.ps1 -Action install
  .\create-intellij-auto-startup.ps1 -Action test" -ForegroundColor Yellow
    }
}
