# 简化版IntelliJ IDEA监控脚本
# 持续监控IntelliJ IDEA进程，当检测到启动时自动启动前端服务器

param(
    [switch]$Install,
    [switch]$Start,
    [switch]$Stop,
    [switch]$Status
)

$ProjectRoot = $PSScriptRoot
$LogFile = Join-Path $ProjectRoot "logs\simple-monitor.log"
$PidFile = Join-Path $ProjectRoot ".monitor.pid"

# 确保日志目录存在
$LogDir = Split-Path $LogFile -Parent
if (-not (Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] $Message"
    Write-Host $logMessage
    Add-Content -Path $LogFile -Value $logMessage -Encoding UTF8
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

function Start-FrontendServer {
    Write-Log "启动前端服务器..."
    
    try {
        # 检查并清理端口占用
        $portInUse = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
        if ($portInUse) {
            $pid = $portInUse[0].OwningProcess
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Start-Sleep -Seconds 2
        }
        
        # 启动前端服务器
        $process = Start-Process -FilePath "cmd" -ArgumentList "/c `"C:\Program Files\nodejs\npm.cmd`" run dev" -WorkingDirectory $ProjectRoot -WindowStyle Hidden -PassThru
        
        if ($process) {
            Write-Log "前端服务器已启动 (PID: $($process.Id))"
            
            # 等待服务器启动
            $maxWait = 20
            for ($i = 0; $i -lt $maxWait; $i++) {
                Start-Sleep -Seconds 1
                if (Test-FrontendRunning) {
                    Write-Log "前端服务器启动成功! http://localhost:3000"
                    return $true
                }
            }
            
            Write-Log "前端服务器启动超时"
            return $false
        }
    } catch {
        Write-Log "启动前端服务器失败: $($_.Exception.Message)"
        return $false
    }
}

function Start-Monitor {
    Write-Log "启动IntelliJ IDEA监控..."
    
    # 保存当前进程ID
    $PID | Out-File -FilePath $PidFile -Encoding UTF8
    
    $lastIdeaState = $false
    
    while ($true) {
        try {
            $ideaRunning = Test-IntelliJRunning
            $frontendRunning = Test-FrontendRunning
            
            # 检测IntelliJ IDEA启动
            if ($ideaRunning -and -not $lastIdeaState) {
                Write-Log "检测到IntelliJ IDEA启动"
                
                if (-not $frontendRunning) {
                    Write-Log "前端服务器未运行，正在启动..."
                    Start-FrontendServer
                } else {
                    Write-Log "前端服务器已在运行"
                }
            }
            
            # 检测IntelliJ IDEA关闭
            if (-not $ideaRunning -and $lastIdeaState) {
                Write-Log "检测到IntelliJ IDEA关闭"
            }
            
            $lastIdeaState = $ideaRunning
            
            # 每10秒检查一次
            Start-Sleep -Seconds 10
            
        } catch {
            Write-Log "监控过程中出错: $($_.Exception.Message)"
            Start-Sleep -Seconds 5
        }
    }
}

function Stop-Monitor {
    if (Test-Path $PidFile) {
        try {
            $monitorPid = Get-Content $PidFile -ErrorAction SilentlyContinue
            if ($monitorPid) {
                Stop-Process -Id $monitorPid -Force -ErrorAction SilentlyContinue
                Write-Log "监控进程已停止 (PID: $monitorPid)"
            }
            Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
        } catch {
            Write-Log "停止监控失败: $($_.Exception.Message)"
        }
    } else {
        Write-Log "监控未运行"
    }
}

function Get-MonitorStatus {
    $ideaRunning = Test-IntelliJRunning
    $frontendRunning = Test-FrontendRunning
    $monitorRunning = Test-Path $PidFile
    
    Write-Host ""
    Write-Host "=== 云夕AI平台监控状态 ===" -ForegroundColor Cyan
    Write-Host "IntelliJ IDEA: $(if ($ideaRunning) { '✅ 运行中' } else { '❌ 未运行' })"
    Write-Host "前端服务器: $(if ($frontendRunning) { '✅ 运行中' } else { '❌ 未运行' })"
    Write-Host "监控服务: $(if ($monitorRunning) { '✅ 运行中' } else { '❌ 未运行' })"
    if ($frontendRunning) {
        Write-Host "访问地址: http://localhost:3000" -ForegroundColor Yellow
    }
    Write-Host "=========================" -ForegroundColor Cyan
    Write-Host ""
}

function Install-MonitorService {
    Write-Log "安装监控服务..."
    
    # 创建启动脚本
    $startScript = Join-Path $ProjectRoot "start-monitor.bat"
    $startContent = @"
@echo off
echo 启动云夕AI平台监控服务...
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -WindowStyle Hidden -File "simple-intellij-monitor.ps1" -Start
"@
    $startContent | Out-File -FilePath $startScript -Encoding ASCII
    
    # 创建Windows服务注册脚本
    $serviceScript = Join-Path $ProjectRoot "install-monitor-service.bat"
    $serviceContent = @"
@echo off
echo 注册云夕AI平台监控服务到Windows启动项...

REM 添加到启动文件夹
set "startupFolder=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
copy "$startScript" "%startupFolder%\YunxiAI-Monitor.bat"

echo 监控服务已添加到Windows启动项
echo 重启计算机后将自动启动监控
pause
"@
    $serviceContent | Out-File -FilePath $serviceScript -Encoding ASCII
    
    Write-Log "监控服务安装脚本已创建"
    Write-Log "请运行 install-monitor-service.bat 完成安装"
}

# 主逻辑
if ($Install) {
    Install-MonitorService
} elseif ($Start) {
    Write-Log "=== 启动简化版IntelliJ IDEA监控 ==="
    Start-Monitor
} elseif ($Stop) {
    Stop-Monitor
} elseif ($Status) {
    Get-MonitorStatus
} else {
    Write-Host @"
云夕AI平台 - 简化版IntelliJ IDEA监控

用法:
  .\simple-intellij-monitor.ps1 -Install   安装监控服务
  .\simple-intellij-monitor.ps1 -Start     启动监控
  .\simple-intellij-monitor.ps1 -Stop      停止监控
  .\simple-intellij-monitor.ps1 -Status    查看状态

示例:
  .\simple-intellij-monitor.ps1 -Install
  .\simple-intellij-monitor.ps1 -Start
"@ -ForegroundColor Yellow
}
