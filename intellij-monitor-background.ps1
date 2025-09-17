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
