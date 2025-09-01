# 云夕AI平台 - 依赖安装脚本 (管理员版本)

Write-Host "🔧 云夕AI平台 - 依赖安装脚本" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# 检查管理员权限
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")
if (-not $isAdmin) {
    Write-Host "❌ 需要管理员权限！请以管理员身份运行PowerShell" -ForegroundColor Red
    exit 1
}

Write-Host "✅ 管理员权限确认" -ForegroundColor Green

# 检查并安装Chocolatey
if (-not (Get-Command choco -ErrorAction SilentlyContinue)) {
    Write-Host "📦 安装Chocolatey包管理器..." -ForegroundColor Yellow
    Set-ExecutionPolicy Bypass -Scope Process -Force
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
    try {
        Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
        Write-Host "✅ Chocolatey安装成功" -ForegroundColor Green
    } catch {
        Write-Host "❌ Chocolatey安装失败: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Chocolatey已安装" -ForegroundColor Green
}

# 刷新环境变量
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# 检查并安装Node.js
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js已安装: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "📦 安装Node.js..." -ForegroundColor Yellow
    choco install nodejs -y
    
    # 刷新环境变量
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    Write-Host "✅ Node.js安装完成" -ForegroundColor Green
}

# 检查并安装Git
try {
    $gitVersion = git --version
    Write-Host "✅ Git已安装: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "📦 安装Git..." -ForegroundColor Yellow
    choco install git -y
    
    # 刷新环境变量
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    Write-Host "✅ Git安装完成" -ForegroundColor Green
}

# 检查并安装GitHub CLI
try {
    $ghVersion = gh --version
    Write-Host "✅ GitHub CLI已安装: $($ghVersion.Split("`n")[0])" -ForegroundColor Green
} catch {
    Write-Host "📦 安装GitHub CLI..." -ForegroundColor Yellow
    choco install gh -y
    Write-Host "✅ GitHub CLI安装完成" -ForegroundColor Green
}

# 安装项目依赖
Write-Host ""
Write-Host "📦 安装项目依赖..." -ForegroundColor Yellow

try {
    npm install
    Write-Host "✅ 项目依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "❌ 项目依赖安装失败" -ForegroundColor Red
    Write-Host "💡 请手动运行: npm install" -ForegroundColor Yellow
}

# 安装额外的监控依赖
Write-Host ""
Write-Host "📦 安装文件监控依赖..." -ForegroundColor Yellow

try {
    npm install chokidar --save-dev
    Write-Host "✅ 文件监控依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "❌ 文件监控依赖安装失败" -ForegroundColor Red
}

Write-Host ""
Write-Host "🎉 所有依赖安装完成！" -ForegroundColor Green

Write-Host ""
Write-Host "按任意键继续..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
