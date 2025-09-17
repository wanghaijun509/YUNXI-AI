# 修复IntelliJ IDEA自动启动前端服务器问题
# 一键诊断、修复和验证解决方案

param(
    [string]$Action = "diagnose",
    [switch]$Force
)

$ErrorActionPreference = "Stop"
$ProjectRoot = $PSScriptRoot

# 颜色输出函数
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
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

function Write-Step {
    param([string]$Message)
    Write-ColorOutput "🔧 $Message" "Yellow"
}

function Write-Success {
    param([string]$Message)
    Write-ColorOutput "✅ $Message" "Green"
}

function Write-Error {
    param([string]$Message)
    Write-ColorOutput "❌ $Message" "Red"
}

function Write-Warning {
    param([string]$Message)
    Write-ColorOutput "⚠️  $Message" "Yellow"
}

# 诊断当前问题
function Invoke-Diagnosis {
    Write-Header "深度诊断IntelliJ IDEA自动启动问题"
    
    $issues = @()
    
    # 1. 检查IntelliJ IDEA是否运行
    Write-Step "检查IntelliJ IDEA运行状态..."
    try {
        $ideaProcess = Get-Process -Name "idea64" -ErrorAction SilentlyContinue
        if ($ideaProcess) {
            Write-Success "IntelliJ IDEA正在运行 (PID: $($ideaProcess.Id))"
        } else {
            Write-Warning "IntelliJ IDEA未运行"
            $issues += "IntelliJ IDEA未运行"
        }
    } catch {
        Write-Error "无法检查IntelliJ IDEA状态"
        $issues += "无法检查IntelliJ IDEA状态"
    }
    
    # 2. 检查前端服务器状态
    Write-Step "检查前端服务器状态..."
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Success "前端服务器正在运行 (http://localhost:3000)"
        } else {
            Write-Warning "前端服务器未响应"
            $issues += "前端服务器未运行"
        }
    } catch {
        Write-Warning "前端服务器未运行或无法访问"
        $issues += "前端服务器未运行"
    }
    
    # 3. 检查端口占用
    Write-Step "检查端口3000占用情况..."
    try {
        $portConnection = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
        if ($portConnection) {
            $pid = $portConnection[0].OwningProcess
            $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
            Write-Success "端口3000被进程占用: $($process.ProcessName) (PID: $pid)"
        } else {
            Write-Warning "端口3000未被占用"
            $issues += "端口3000未被占用"
        }
    } catch {
        Write-Warning "无法检查端口占用状态"
    }
    
    # 4. 检查自动启动脚本
    Write-Step "检查自动启动脚本..."
    $scripts = @(
        "auto-start-frontend.ps1",
        "scripts/auto-start-frontend.js",
        "scripts/intellij-startup.js"
    )
    
    foreach ($script in $scripts) {
        $scriptPath = Join-Path $ProjectRoot $script
        if (Test-Path $scriptPath) {
            Write-Success "脚本存在: $script"
        } else {
            Write-Warning "脚本缺失: $script"
            $issues += "脚本缺失: $script"
        }
    }
    
    # 5. 检查Windows任务计划程序
    Write-Step "检查Windows任务计划程序..."
    try {
        $task = Get-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -ErrorAction SilentlyContinue
        if ($task) {
            Write-Success "Windows任务存在，状态: $($task.State)"
        } else {
            Write-Warning "Windows任务不存在"
            $issues += "Windows任务不存在"
        }
    } catch {
        Write-Warning "无法检查Windows任务"
        $issues += "无法检查Windows任务"
    }
    
    # 6. 检查IntelliJ IDEA外部工具配置
    Write-Step "检查IntelliJ IDEA外部工具配置..."
    $externalToolsConfig = Join-Path $ProjectRoot "intellij-external-tools.xml"
    if (Test-Path $externalToolsConfig) {
        Write-Success "外部工具配置文件存在"
    } else {
        Write-Warning "外部工具配置文件不存在"
        $issues += "外部工具配置文件不存在"
    }
    
    # 7. 检查Node.js和npm
    Write-Step "检查Node.js和npm..."
    try {
        $nodeVersion = node --version 2>$null
        $npmVersion = npm --version 2>$null
        Write-Success "Node.js: $nodeVersion, npm: $npmVersion"
    } catch {
        Write-Error "Node.js或npm未安装或不在PATH中"
        $issues += "Node.js或npm问题"
    }
    
    # 总结诊断结果
    Write-Header "诊断结果总结"
    if ($issues.Count -eq 0) {
        Write-Success "未发现明显问题，系统应该正常工作"
    } else {
        Write-Warning "发现以下问题:"
        foreach ($issue in $issues) {
            Write-ColorOutput "  • $issue" "Red"
        }
    }
    
    return $issues
}

# 修复问题
function Invoke-Fix {
    Write-Header "修复IntelliJ IDEA自动启动问题"
    
    # 1. 安装完整的自动启动系统
    Write-Step "安装完整的自动启动系统..."
    try {
        & "$ProjectRoot\intellij-auto-startup-system.ps1" -Action install
        Write-Success "自动启动系统安装完成"
    } catch {
        Write-Error "安装自动启动系统失败: $($_.Exception.Message)"
    }
    
    # 2. 修复脚本编码问题
    Write-Step "修复脚本编码问题..."
    try {
        # 重新创建无编码问题的启动脚本
        $cleanScript = '@echo off
chcp 65001 >nul
echo Starting Yunxi AI Frontend Server...
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "intellij-auto-startup-system.ps1" -Action start-frontend
echo Frontend server startup completed.
pause'
        $cleanScript | Out-File -FilePath (Join-Path $ProjectRoot "start-frontend-clean.bat") -Encoding ASCII
        Write-Success "Created clean startup script"
    } catch {
        Write-Error "Failed to fix script encoding: $($_.Exception.Message)"
    }
    
    # 3. 创建IntelliJ IDEA集成方案
    Write-Step "创建IntelliJ IDEA集成方案..."
    try {
        $ideaConfig = @"
# IntelliJ IDEA 自动启动前端服务器配置

## 方案1: External Tools (推荐)
1. 打开IntelliJ IDEA
2. File -> Settings -> Tools -> External Tools
3. 点击 "+" 添加新工具:
   - Name: Start Yunxi AI Frontend
   - Program: powershell
   - Arguments: -ExecutionPolicy Bypass -File "$ProjectRoot\intellij-auto-startup-system.ps1" -Action start-frontend
   - Working directory: $ProjectRoot

## 方案2: 启动时手动运行
双击运行: start-frontend-clean.bat

## 方案3: 使用npm脚本
在IntelliJ IDEA终端中运行: npm run dev

## 验证
访问 http://localhost:3000 确认前端服务器正常运行
"@
        $ideaConfig | Out-File -FilePath (Join-Path $ProjectRoot "IntelliJ-Integration-Guide.md") -Encoding UTF8
        Write-Success "Created IntelliJ IDEA integration guide"
    } catch {
        Write-Error "Failed to create integration guide: $($_.Exception.Message)"
    }
    
    # 4. 启动前端服务器进行测试
    Write-Step "启动前端服务器进行测试..."
    try {
        & "$ProjectRoot\intellij-auto-startup-system.ps1" -Action start-frontend
        Write-Success "前端服务器启动测试完成"
    } catch {
        Write-Error "启动前端服务器失败: $($_.Exception.Message)"
    }
}

# 验证修复结果
function Invoke-Verification {
    Write-Header "验证修复结果"
    
    $testsPassed = 0
    $totalTests = 5
    
    # 测试1: 前端服务器可访问性
    Write-Step "测试1: 前端服务器可访问性..."
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 10 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Success "前端服务器可正常访问"
            $testsPassed++
        } else {
            Write-Error "前端服务器响应异常"
        }
    } catch {
        Write-Error "前端服务器无法访问"
    }
    
    # 测试2: 脚本功能测试
    Write-Step "测试2: 脚本功能测试..."
    try {
        $status = & "$ProjectRoot\intellij-auto-startup-system.ps1" -Action status
        Write-Success "自动启动脚本功能正常"
        $testsPassed++
    } catch {
        Write-Error "自动启动脚本功能异常"
    }
    
    # 测试3: Node.js脚本测试
    Write-Step "测试3: Node.js脚本测试..."
    try {
        $nodeStatus = node "$ProjectRoot\scripts\auto-start-frontend.js" status
        Write-Success "Node.js脚本功能正常"
        $testsPassed++
    } catch {
        Write-Error "Node.js脚本功能异常"
    }
    
    # 测试4: 端口管理测试
    Write-Step "测试4: 端口管理测试..."
    try {
        $portConnection = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
        if ($portConnection) {
            Write-Success "端口3000正确被占用"
            $testsPassed++
        } else {
            Write-Error "端口3000未被占用"
        }
    } catch {
        Write-Error "端口检查失败"
    }
    
    # 测试5: 监控系统测试
    Write-Step "测试5: 监控系统测试..."
    try {
        $task = Get-ScheduledTask -TaskName "YunxiAI-IntelliJ-AutoStart" -ErrorAction SilentlyContinue
        if ($task) {
            Write-Success "监控系统已安装"
            $testsPassed++
        } else {
            Write-Warning "监控系统未安装（可选）"
        }
    } catch {
        Write-Warning "监控系统检查失败"
    }
    
    # 总结验证结果
    Write-Header "验证结果总结"
    $successRate = ($testsPassed / $totalTests) * 100
    
    if ($testsPassed -eq $totalTests) {
        Write-Success "所有测试通过! 系统完全正常 ($testsPassed/$totalTests)"
    } elseif ($testsPassed -ge 3) {
        Write-Warning "大部分测试通过，系统基本正常 ($testsPassed/$totalTests, $successRate%)"
    } else {
        Write-Error "多项测试失败，需要进一步修复 ($testsPassed/$totalTests, $successRate%)"
    }
    
    Write-ColorOutput ""
    Write-ColorOutput "🌐 前端访问地址: http://localhost:3000" "Yellow"
    Write-ColorOutput "📖 集成指南: IntelliJ-Integration-Guide.md" "Gray"
    Write-ColorOutput "🔧 手动启动: start-frontend-clean.bat" "Gray"
    Write-ColorOutput ""
}

# 主函数
function Main {
    Write-Header "云夕AI平台 - IntelliJ IDEA自动启动修复工具"
    
    switch ($Action.ToLower()) {
        "diagnose" {
            $issues = Invoke-Diagnosis
            if ($issues.Count -gt 0) {
                Write-ColorOutput ""
                Write-ColorOutput "💡 建议运行修复: .\fix-intellij-auto-startup.ps1 -Action fix" "Yellow"
            }
        }
        
        "fix" {
            Invoke-Fix
            Write-ColorOutput ""
            Write-ColorOutput "💡 建议运行验证: .\fix-intellij-auto-startup.ps1 -Action verify" "Yellow"
        }
        
        "verify" {
            Invoke-Verification
        }
        
        "all" {
            Invoke-Diagnosis
            Write-ColorOutput ""
            Read-Host "按Enter键继续修复..."
            Invoke-Fix
            Write-ColorOutput ""
            Read-Host "按Enter键继续验证..."
            Invoke-Verification
        }
        
        default {
            Write-Host "Yunxi AI Platform - IntelliJ IDEA Auto-startup Fix Tool

Usage: .\fix-intellij-auto-startup.ps1 [-Action <action>] [-Force]

Actions:
  diagnose    Diagnose current issues
  fix         Fix discovered issues
  verify      Verify fix results
  all         Execute complete diagnose-fix-verify workflow

Examples:
  .\fix-intellij-auto-startup.ps1 -Action diagnose
  .\fix-intellij-auto-startup.ps1 -Action fix
  .\fix-intellij-auto-startup.ps1 -Action all" -ForegroundColor Yellow
        }
    }
}

# 执行主函数
try {
    Main
} catch {
    Write-Error "执行失败: $($_.Exception.Message)"
    exit 1
}
