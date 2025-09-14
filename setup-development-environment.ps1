# 云夕AI平台 - 开发环境自动安装脚本
# PowerShell 脚本，用于自动安装和配置完整的开发环境

param(
    [switch]$Force,
    [switch]$SkipNodejs,
    [switch]$SkipGit,
    [switch]$Verify
)

Write-Host "🚀 云夕AI平台 - 开发环境安装脚本" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# 检查管理员权限
function Test-Administrator {
    $currentUser = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($currentUser)
    return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

if (-not (Test-Administrator)) {
    Write-Host "❌ 需要管理员权限运行此脚本" -ForegroundColor Red
    Write-Host "请右键点击PowerShell并选择'以管理员身份运行'" -ForegroundColor Yellow
    exit 1
}

# 设置执行策略
Write-Host "🔧 设置PowerShell执行策略..." -ForegroundColor Yellow
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force

# 检查Chocolatey
function Install-Chocolatey {
    Write-Host "📦 检查Chocolatey包管理器..." -ForegroundColor Yellow
    
    if (!(Get-Command choco -ErrorAction SilentlyContinue)) {
        Write-Host "📥 安装Chocolatey..." -ForegroundColor Green
        Set-ExecutionPolicy Bypass -Scope Process -Force
        [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
        iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
        
        # 刷新环境变量
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    } else {
        Write-Host "✅ Chocolatey 已安装" -ForegroundColor Green
    }
}

# 安装Node.js
function Install-NodeJS {
    if ($SkipNodejs) {
        Write-Host "⏭️ 跳过Node.js安装" -ForegroundColor Yellow
        return
    }
    
    Write-Host "🟢 检查Node.js..." -ForegroundColor Yellow
    
    if (!(Get-Command node -ErrorAction SilentlyContinue) -or $Force) {
        Write-Host "📥 安装Node.js LTS版本..." -ForegroundColor Green
        choco install nodejs-lts -y
        
        # 刷新环境变量
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        Write-Host "✅ Node.js 安装完成" -ForegroundColor Green
    } else {
        $nodeVersion = node --version
        Write-Host "✅ Node.js 已安装: $nodeVersion" -ForegroundColor Green
    }
}

# 安装Git
function Install-Git {
    if ($SkipGit) {
        Write-Host "⏭️ 跳过Git安装" -ForegroundColor Yellow
        return
    }
    
    Write-Host "📚 检查Git..." -ForegroundColor Yellow
    
    if (!(Get-Command git -ErrorAction SilentlyContinue) -or $Force) {
        Write-Host "📥 安装Git..." -ForegroundColor Green
        choco install git -y
        
        # 刷新环境变量
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        Write-Host "✅ Git 安装完成" -ForegroundColor Green
    } else {
        $gitVersion = git --version
        Write-Host "✅ Git 已安装: $gitVersion" -ForegroundColor Green
    }
}

# 安装VS Code (可选)
function Install-VSCode {
    Write-Host "💻 检查VS Code..." -ForegroundColor Yellow
    
    if (!(Get-Command code -ErrorAction SilentlyContinue)) {
        $response = Read-Host "是否安装VS Code? (y/n)"
        if ($response -eq 'y' -or $response -eq 'Y') {
            Write-Host "📥 安装VS Code..." -ForegroundColor Green
            choco install vscode -y
            Write-Host "✅ VS Code 安装完成" -ForegroundColor Green
        }
    } else {
        Write-Host "✅ VS Code 已安装" -ForegroundColor Green
    }
}

# 验证安装
function Test-Installation {
    Write-Host "🔍 验证安装..." -ForegroundColor Yellow
    
    $errors = @()
    
    # 检查Node.js
    try {
        $nodeVersion = node --version
        Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
    } catch {
        $errors += "Node.js 未正确安装"
        Write-Host "❌ Node.js 未找到" -ForegroundColor Red
    }
    
    # 检查npm
    try {
        $npmVersion = npm --version
        Write-Host "✅ npm: $npmVersion" -ForegroundColor Green
    } catch {
        $errors += "npm 未正确安装"
        Write-Host "❌ npm 未找到" -ForegroundColor Red
    }
    
    # 检查Git
    try {
        $gitVersion = git --version
        Write-Host "✅ Git: $gitVersion" -ForegroundColor Green
    } catch {
        $errors += "Git 未正确安装"
        Write-Host "❌ Git 未找到" -ForegroundColor Red
    }
    
    if ($errors.Count -eq 0) {
        Write-Host "🎉 所有工具安装成功！" -ForegroundColor Green
        return $true
    } else {
        Write-Host "❌ 发现问题:" -ForegroundColor Red
        $errors | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
        return $false
    }
}

# 配置npm
function Configure-NPM {
    Write-Host "⚙️ 配置npm..." -ForegroundColor Yellow
    
    # 设置npm镜像源（可选）
    $response = Read-Host "是否配置npm淘宝镜像源以加速下载? (y/n)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        npm config set registry https://registry.npmmirror.com
        Write-Host "✅ npm镜像源已设置为淘宝源" -ForegroundColor Green
    }
    
    # 设置npm缓存目录
    $npmCache = "$env:USERPROFILE\.npm-cache"
    npm config set cache $npmCache
    Write-Host "✅ npm缓存目录已设置" -ForegroundColor Green
}

# 主安装流程
function Start-Installation {
    try {
        Install-Chocolatey
        Install-NodeJS
        Install-Git
        Install-VSCode
        
        # 刷新环境变量
        Write-Host "🔄 刷新环境变量..." -ForegroundColor Yellow
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        Configure-NPM
        
        if (Test-Installation) {
            Write-Host "🎊 开发环境安装完成！" -ForegroundColor Green
            Write-Host "📝 接下来的步骤:" -ForegroundColor Cyan
            Write-Host "  1. 重启PowerShell或命令提示符" -ForegroundColor White
            Write-Host "  2. 进入项目目录: cd E:\YUNXI_AI" -ForegroundColor White
            Write-Host "  3. 验证依赖: npm install" -ForegroundColor White
            Write-Host "  4. 启动开发服务器: npm run dev" -ForegroundColor White
        } else {
            Write-Host "❌ 安装过程中出现问题，请检查错误信息" -ForegroundColor Red
        }
        
    } catch {
        Write-Host "❌ 安装过程中发生错误: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
}

# 仅验证模式
if ($Verify) {
    Test-Installation
    exit
}

# 开始安装
Start-Installation

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "🏁 脚本执行完成" -ForegroundColor Cyan
