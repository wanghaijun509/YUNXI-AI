# IntelliJ IDEA 自动启动前端服务器系统
# 解决IntelliJ IDEA启动时没有自动触发脚本的问题

param(
    [string]$Action = "install",
    [switch]$Force,
    [switch]$Debug
)

$ErrorActionPreference = "Stop"

# 项目根目录
$ProjectRoot = $PSScriptRoot
$LogFile = Join-Path $ProjectRoot "logs\intellij-auto-startup.log"

# 确保日志目录存在
$LogDir = Split-Path $LogFile -Parent
if (-not (Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

# 日志函数
function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    
    Write-Host $logMessage -ForegroundColor $(
        switch ($Level) {
            "ERROR" { "Red" }
            "WARN" { "Yellow" }
            "SUCCESS" { "Green" }
            default { "White" }
        }
    )
    
    Add-Content -Path $LogFile -Value $logMessage -Encoding UTF8
}

# 检查IntelliJ IDEA是否运行
function Test-IntelliJRunning {
    try {
        $processes = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
        return $processes.Count -gt 0
    } catch {
        return $false
    }
}

# 检查前端服务器是否运行
function Test-FrontendRunning {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -ErrorAction SilentlyContinue
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

# 启动前端服务器
function Start-FrontendServer {
    Write-Log "启动前端服务器..."
    
    try {
        # 检查端口占用
        $portInUse = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
        if ($portInUse) {
            Write-Log "端口3000被占用，尝试清理..." "WARN"
            $pid = $portInUse[0].OwningProcess
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Start-Sleep -Seconds 2
        }
        
        # 启动服务器
        $processInfo = New-Object System.Diagnostics.ProcessStartInfo
        $processInfo.FileName = "cmd"
        $processInfo.Arguments = "/c `"C:\Program Files\nodejs\npm.cmd`" run dev"
        $processInfo.WorkingDirectory = $ProjectRoot
        $processInfo.UseShellExecute = $false
        $processInfo.CreateNoWindow = $true
        
        $process = [System.Diagnostics.Process]::Start($processInfo)
        
        if ($process) {
            Write-Log "前端服务器进程已启动 (PID: $($process.Id))"
            
            # 等待服务器启动
            $maxWait = 30
            $waited = 0
            
            do {
                Start-Sleep -Seconds 1
                $waited++
                
                if (Test-FrontendRunning) {
                    Write-Log "前端服务器启动成功! http://localhost:3000" "SUCCESS"
                    return $true
                }
            } while ($waited -lt $maxWait)
            
            Write-Log "前端服务器启动超时" "ERROR"
            return $false
        }
    } catch {
        Write-Log "启动前端服务器失败: $($_.Exception.Message)" "ERROR"
        return $false
    }
}

# 创建Windows任务计划程序任务
function Install-WindowsTask {
    Write-Log "安装Windows任务计划程序任务..."
    
    $taskName = "YunxiAI-IntelliJ-AutoStart"
    $scriptPath = Join-Path $ProjectRoot "intellij-monitor-service.ps1"
    
    # 创建监控服务脚本
    $monitorScript = @"
# IntelliJ IDEA 监控服务
`$ErrorActionPreference = "SilentlyContinue"

while (`$true) {
    `$ideaProcess = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
    `$frontendRunning = try { 
        `$response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 3
        `$response.StatusCode -eq 200 
    } catch { `$false }
    
    if (`$ideaProcess -and -not `$frontendRunning) {
        Write-Host "检测到IntelliJ IDEA运行但前端服务器未启动，正在启动..."
        Set-Location "$ProjectRoot"
        Start-Process -FilePath "powershell" -ArgumentList "-ExecutionPolicy Bypass -File `"$ProjectRoot\intellij-auto-startup-system.ps1`" -Action start-frontend" -WindowStyle Hidden
        Start-Sleep -Seconds 30
    }
    
    Start-Sleep -Seconds 10
}
"@
    
    $monitorScript | Out-File -FilePath $scriptPath -Encoding UTF8
    
    # 删除现有任务（如果存在）
    try {
        Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
    } catch {}
    
    # 创建新任务
    $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptPath`""
    $trigger = New-ScheduledTaskTrigger -AtStartup
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
    $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive
    
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description "云夕AI平台 - IntelliJ IDEA自动启动前端服务器"
    
    Write-Log "Windows任务计划程序任务已安装" "SUCCESS"
}

# 创建IntelliJ IDEA启动脚本
function Install-IntelliJStartupScript {
    Write-Log "配置IntelliJ IDEA启动脚本..."
    
    # 创建启动脚本
    $startupScript = Join-Path $ProjectRoot "intellij-startup-hook.bat"
    $startupContent = @"
@echo off
echo 云夕AI平台 - IntelliJ IDEA启动钩子
echo 正在启动前端服务器...

cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "intellij-auto-startup-system.ps1" -Action start-frontend

echo 前端服务器启动完成
timeout /t 3 >nul
"@
    
    $startupContent | Out-File -FilePath $startupScript -Encoding ASCII
    
    Write-Log "IntelliJ IDEA启动脚本已创建: $startupScript" "SUCCESS"
    
    # 创建IntelliJ IDEA配置说明
    $configGuide = @"
# IntelliJ IDEA 自动启动配置指南

## 方法1: 使用External Tools (推荐)
1. 打开IntelliJ IDEA
2. 进入 File -> Settings -> Tools -> External Tools
3. 点击 "+" 添加新工具
4. 配置如下:
   - Name: 启动云夕AI前端服务器
   - Program: powershell
   - Arguments: -ExecutionPolicy Bypass -File "$ProjectRoot\intellij-auto-startup-system.ps1" -Action start-frontend
   - Working directory: $ProjectRoot
   - 勾选 "Open console for tool output"

## 方法2: 使用Startup Tasks插件
1. 安装 "Startup Tasks" 插件
2. 在Settings -> Tools -> Startup Tasks中添加:
   - Command: "$startupScript"
   - Working Directory: $ProjectRoot

## 方法3: 手动启动
运行以下命令启动前端服务器:
powershell -ExecutionPolicy Bypass -File "$ProjectRoot\intellij-auto-startup-system.ps1" -Action start-frontend

## 验证
访问 http://localhost:3000 确认前端服务器正常运行
"@
    
    $configGuide | Out-File -FilePath (Join-Path $ProjectRoot "IntelliJ-IDEA-配置指南.md") -Encoding UTF8
    
    Write-Log "配置指南已创建" "SUCCESS"
}

# 启动监控服务
function Start-MonitorService {
    Write-Log "启动IntelliJ IDEA监控服务..."
    
    $taskName = "YunxiAI-IntelliJ-AutoStart"
    
    try {
        Start-ScheduledTask -TaskName $taskName
        Write-Log "监控服务已启动" "SUCCESS"
    } catch {
        Write-Log "启动监控服务失败: $($_.Exception.Message)" "ERROR"
        return $false
    }
    
    return $true
}

# 停止监控服务
function Stop-MonitorService {
    Write-Log "停止IntelliJ IDEA监控服务..."
    
    $taskName = "YunxiAI-IntelliJ-AutoStart"
    
    try {
        Stop-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
        Write-Log "监控服务已停止" "SUCCESS"
    } catch {
        Write-Log "停止监控服务失败: $($_.Exception.Message)" "WARN"
    }
}

# 卸载系统
function Uninstall-System {
    Write-Log "卸载IntelliJ IDEA自动启动系统..."
    
    # 停止并删除任务
    Stop-MonitorService
    
    try {
        Unregister-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -Confirm:$false -ErrorAction SilentlyContinue
        Write-Log "Windows任务已删除" "SUCCESS"
    } catch {}
    
    # 删除脚本文件
    $filesToDelete = @(
        "intellij-monitor-service.ps1",
        "intellij-startup-hook.bat"
    )
    
    foreach ($file in $filesToDelete) {
        $filePath = Join-Path $ProjectRoot $file
        if (Test-Path $filePath) {
            Remove-Item $filePath -Force
            Write-Log "已删除文件: $file" "SUCCESS"
        }
    }
}

# 获取系统状态
function Get-SystemStatus {
    $ideaRunning = Test-IntelliJRunning
    $frontendRunning = Test-FrontendRunning
    
    $taskStatus = try {
        $task = Get-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -ErrorAction SilentlyContinue
        if ($task) { $task.State } else { "不存在" }
    } catch { "不存在" }
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "   云夕AI平台 - 自动启动系统状态" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "🔧 IntelliJ IDEA: $(if ($ideaRunning) { '✅ 运行中' } else { '❌ 未运行' })" -ForegroundColor White
    Write-Host "🌐 前端服务器: $(if ($frontendRunning) { '✅ 运行中' } else { '❌ 未运行' })" -ForegroundColor White
    Write-Host "⚙️  监控任务: $taskStatus" -ForegroundColor White
    if ($frontendRunning) {
        Write-Host "🔗 访问地址: http://localhost:3000" -ForegroundColor Yellow
    }
    Write-Host "📝 日志文件: $LogFile" -ForegroundColor Gray
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
}

# 主函数
function Main {
    Write-Log "=== IntelliJ IDEA 自动启动系统 ==="
    
    switch ($Action.ToLower()) {
        "install" {
            Write-Log "安装IntelliJ IDEA自动启动系统..."
            Install-WindowsTask
            Install-IntelliJStartupScript
            Start-MonitorService
            Write-Log "安装完成!" "SUCCESS"
            Get-SystemStatus
        }
        
        "start-frontend" {
            if (Start-FrontendServer) {
                Write-Log "前端服务器启动成功!" "SUCCESS"
            } else {
                Write-Log "前端服务器启动失败!" "ERROR"
                exit 1
            }
        }
        
        "start-monitor" {
            Start-MonitorService
        }
        
        "stop-monitor" {
            Stop-MonitorService
        }
        
        "status" {
            Get-SystemStatus
        }
        
        "uninstall" {
            Uninstall-System
            Write-Log "卸载完成!" "SUCCESS"
        }
        
        "test" {
            Write-Log "测试系统功能..."
            $ideaRunning = Test-IntelliJRunning
            $frontendRunning = Test-FrontendRunning
            
            Write-Log "IntelliJ IDEA运行状态: $ideaRunning"
            Write-Log "前端服务器运行状态: $frontendRunning"
            
            if ($ideaRunning -and -not $frontendRunning) {
                Write-Log "检测到需要启动前端服务器"
                Start-FrontendServer
            }
        }
        
        default {
            Write-Host @"
云夕AI平台 - IntelliJ IDEA 自动启动系统

用法: .\intellij-auto-startup-system.ps1 [-Action <action>] [-Force] [-Debug]

操作:
  install         安装自动启动系统
  start-frontend  启动前端服务器
  start-monitor   启动监控服务
  stop-monitor    停止监控服务
  status          显示系统状态
  uninstall       卸载系统
  test            测试系统功能

示例:
  .\intellij-auto-startup-system.ps1 -Action install
  .\intellij-auto-startup-system.ps1 -Action status
  .\intellij-auto-startup-system.ps1 -Action start-frontend
"@ -ForegroundColor Yellow
        }
    }
}

# 执行主函数
try {
    Main
} catch {
    Write-Log "执行失败: $($_.Exception.Message)" "ERROR"
    exit 1
}
