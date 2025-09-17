# 自动启动前端服务器脚本 - PowerShell版本
# 当IntelliJ IDEA启动时自动执行

param(
    [string]$Action = "start",
    [int]$Port = 3000,
    [switch]$Force,
    [switch]$Quiet
)

# 设置错误处理
$ErrorActionPreference = "Stop"

# 颜色输出函数
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    if (-not $Quiet) {
        Write-Host $Message -ForegroundColor $Color
    }
}

# 日志函数
function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    
    Write-ColorOutput $logMessage
    
    # 确保日志目录存在
    $logDir = Join-Path $PSScriptRoot "logs"
    if (-not (Test-Path $logDir)) {
        New-Item -ItemType Directory -Path $logDir -Force | Out-Null
    }
    
    $logFile = Join-Path $logDir "auto-start-frontend.log"
    Add-Content -Path $logFile -Value $logMessage
}

# 检查端口占用
function Test-PortInUse {
    param([int]$Port)
    
    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        return $connections.Count -gt 0
    } catch {
        # 如果Get-NetTCPConnection不可用，使用netstat
        $netstat = netstat -ano | Select-String ":$Port"
        return $netstat.Count -gt 0
    }
}

# 获取占用端口的进程ID
function Get-PortProcess {
    param([int]$Port)
    
    try {
        $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($connection) {
            return $connection.OwningProcess
        }
    } catch {
        # 使用netstat作为备选方案
        $netstatOutput = netstat -ano | Select-String ":$Port"
        if ($netstatOutput) {
            $line = $netstatOutput[0].Line
            $parts = $line -split '\s+' | Where-Object { $_ -ne '' }
            if ($parts.Count -ge 5) {
                return [int]$parts[4]
            }
        }
    }
    
    return $null
}

# 终止进程
function Stop-PortProcess {
    param([int]$Port)
    
    $pid = Get-PortProcess -Port $Port
    if ($pid) {
        try {
            Write-Log "终止占用端口 $Port 的进程 $pid..." "WARN"
            Stop-Process -Id $pid -Force
            Start-Sleep -Seconds 2
            Write-Log "成功终止进程 $pid"
            return $true
        } catch {
            Write-Log "终止进程 $pid 失败: $($_.Exception.Message)" "ERROR"
            return $false
        }
    }
    
    return $false
}

# 检查环境
function Test-Environment {
    Write-Log "检查开发环境..."
    
    # 检查Node.js
    try {
        $nodeVersion = node --version
        Write-Log "Node.js: $nodeVersion"
    } catch {
        Write-Log "Node.js 未安装或未添加到PATH" "ERROR"
        return $false
    }
    
    # 检查npm
    try {
        $npmVersion = npm --version
        Write-Log "npm: $npmVersion"
    } catch {
        Write-Log "npm 不可用" "ERROR"
        return $false
    }
    
    # 检查package.json
    $packageJson = Join-Path $PSScriptRoot "package.json"
    if (-not (Test-Path $packageJson)) {
        Write-Log "未找到package.json文件" "ERROR"
        return $false
    }
    
    return $true
}

# 启动前端服务器
function Start-FrontendServer {
    param([int]$Port)
    
    Write-Log "准备启动前端服务器..."
    
    # 检查环境
    if (-not (Test-Environment)) {
        throw "环境检查失败"
    }
    
    # 检查端口占用
    if (Test-PortInUse -Port $Port) {
        if ($Force) {
            Write-Log "端口 $Port 已被占用，强制清理..." "WARN"
            Stop-PortProcess -Port $Port
        } else {
            Write-Log "端口 $Port 已被占用，请使用 -Force 参数强制清理" "ERROR"
            throw "端口被占用"
        }
    }
    
    # 切换到项目根目录
    Set-Location $PSScriptRoot
    
    Write-Log "Starting frontend development server (Port: $Port)..."
    
    # 启动服务器进程
    $processInfo = New-Object System.Diagnostics.ProcessStartInfo
    $processInfo.FileName = "npm"
    $processInfo.Arguments = "run dev"
    $processInfo.WorkingDirectory = $PSScriptRoot
    $processInfo.UseShellExecute = $false
    $processInfo.CreateNoWindow = $false
    
    $process = [System.Diagnostics.Process]::Start($processInfo)
    
    if ($process) {
        Write-Log "前端服务器进程已启动 (PID: $($process.Id))"
        
        # 保存进程ID到文件
        $pidFile = Join-Path $PSScriptRoot ".frontend-server.pid"
        $process.Id | Out-File -FilePath $pidFile -Encoding UTF8
        
        # 等待服务器启动
        Write-Log "等待服务器启动..."
        $maxWait = 30
        $waited = 0
        
        do {
            Start-Sleep -Seconds 1
            $waited++
            
            if (Test-PortInUse -Port $Port) {
                Write-Log "前端服务器启动成功!" "SUCCESS"
                return $true
            }
        } while ($waited -lt $maxWait)
        
        Write-Log "服务器启动超时" "ERROR"
        return $false
    } else {
        Write-Log "启动前端服务器失败" "ERROR"
        return $false
    }
}

# 停止前端服务器
function Stop-FrontendServer {
    Write-Log "停止前端服务器..."
    
    $pidFile = Join-Path $PSScriptRoot ".frontend-server.pid"
    
    if (Test-Path $pidFile) {
        try {
            $pid = Get-Content $pidFile -ErrorAction SilentlyContinue
            if ($pid) {
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                Write-Log "已停止前端服务器进程 (PID: $pid)"
            }
            Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
        } catch {
            Write-Log "停止服务器时出错: $($_.Exception.Message)" "WARN"
        }
    }
    
    # 清理端口占用
    Stop-PortProcess -Port $Port | Out-Null
    
    Write-Log "前端服务器已停止"
}

# 获取服务器状态
function Get-ServerStatus {
    $pidFile = Join-Path $PSScriptRoot ".frontend-server.pid"
    $isRunning = Test-PortInUse -Port $Port
    
    $status = @{
        Port = $Port
        IsRunning = $isRunning
        PID = $null
        Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    }
    
    if (Test-Path $pidFile) {
        try {
            $status.PID = Get-Content $pidFile -ErrorAction SilentlyContinue
        } catch {
            # 忽略错误
        }
    }
    
    return $status
}

# 显示启动摘要
function Show-StartupSummary {
    $status = Get-ServerStatus
    
    Write-ColorOutput ""
    Write-ColorOutput "========================================" "Cyan"
    Write-ColorOutput "   🎉 前端服务器启动完成！" "Green"
    Write-ColorOutput "========================================" "Cyan"
    Write-ColorOutput ""
    Write-ColorOutput "Status: $(if ($status.IsRunning) { 'Running' } else { 'Stopped' })" "White"
    if ($status.IsRunning) {
        Write-ColorOutput "🌐 访问地址: http://localhost:$($status.Port)" "Yellow"
        if ($status.PID) {
            Write-ColorOutput "🔧 进程ID: $($status.PID)" "White"
        }
    }
    Write-ColorOutput "⏰ 时间: $($status.Timestamp)" "White"
    Write-ColorOutput "========================================" "Cyan"
    Write-ColorOutput "💡 提示: 前端服务器已自动启动，可以开始开发了！" "Green"
    Write-ColorOutput ""
}

# 主函数
function Main {
    try {
        switch ($Action.ToLower()) {
            "start" {
                Write-ColorOutput "启动前端服务器..." "Yellow"
                if (Start-FrontendServer -Port $Port) {
                    Show-StartupSummary
                } else {
                    Write-ColorOutput "❌ 前端服务器启动失败" "Red"
                    exit 1
                }
            }
            
            "stop" {
                Stop-FrontendServer
                Write-ColorOutput "⏹️ 前端服务器已停止" "Yellow"
            }
            
            "restart" {
                Stop-FrontendServer
                Start-Sleep -Seconds 2
                if (Start-FrontendServer -Port $Port) {
                    Show-StartupSummary
                } else {
                    Write-ColorOutput "❌ 前端服务器重启失败" "Red"
                    exit 1
                }
            }
            
            "status" {
                $status = Get-ServerStatus
                Write-ColorOutput "📊 前端服务器状态:" "Cyan"
                $status | ConvertTo-Json -Depth 2 | Write-ColorOutput
            }
            
            default {
                Write-ColorOutput "用法: .\auto-start-frontend.ps1 [-Action start|stop|restart|status] [-Port 3000] [-Force] [-Quiet]" "Yellow"
                Write-ColorOutput ""
                Write-ColorOutput "参数说明:" "White"
                Write-ColorOutput "  -Action   操作类型 (start, stop, restart, status)" "Gray"
                Write-ColorOutput "  -Port     端口号 (默认: 3000)" "Gray"
                Write-ColorOutput "  -Force    强制清理端口占用" "Gray"
                Write-ColorOutput "  -Quiet    静默模式" "Gray"
            }
        }
    } catch {
        Write-Log "执行失败: $($_.Exception.Message)" "ERROR"
        Write-ColorOutput "❌ 执行失败: $($_.Exception.Message)" "Red"
        exit 1
    }
}

# 执行主函数
Main
