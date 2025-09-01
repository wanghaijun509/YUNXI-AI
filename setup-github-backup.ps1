# 云夕AI平台 - GitHub备份系统设置 (PowerShell管理员版本)
# 需要管理员权限运行

param(
    [string]$GitHubUsername = "",
    [string]$RepoName = "YUNXI_AI",
    [switch]$AutoSetup = $false
)

Write-Host "🚀 云夕AI平台 - GitHub备份系统设置 (管理员版本)" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

# 检查管理员权限
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")
if (-not $isAdmin) {
    Write-Host "❌ 需要管理员权限！请以管理员身份运行PowerShell" -ForegroundColor Red
    exit 1
}

Write-Host "✅ 管理员权限确认" -ForegroundColor Green

# 检查Git是否安装
try {
    $gitVersion = git --version
    Write-Host "✅ Git已安装: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git未安装，正在安装..." -ForegroundColor Red
    
    # 使用Chocolatey安装Git
    if (-not (Get-Command choco -ErrorAction SilentlyContinue)) {
        Write-Host "📦 安装Chocolatey包管理器..." -ForegroundColor Yellow
        Set-ExecutionPolicy Bypass -Scope Process -Force
        [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
        iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    }
    
    Write-Host "📦 安装Git..." -ForegroundColor Yellow
    choco install git -y
    
    # 刷新环境变量
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    Write-Host "✅ Git安装完成" -ForegroundColor Green
}

# 检查GitHub CLI是否安装
try {
    $ghVersion = gh --version
    Write-Host "✅ GitHub CLI已安装: $($ghVersion.Split("`n")[0])" -ForegroundColor Green
} catch {
    Write-Host "📦 安装GitHub CLI..." -ForegroundColor Yellow
    choco install gh -y
    Write-Host "✅ GitHub CLI安装完成" -ForegroundColor Green
}

# 获取GitHub用户名
if (-not $GitHubUsername) {
    $GitHubUsername = Read-Host "请输入您的GitHub用户名"
}

if (-not $GitHubUsername) {
    Write-Host "❌ GitHub用户名不能为空" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🔧 配置Git用户信息..." -ForegroundColor Yellow
git config --global user.name $GitHubUsername
git config --global user.email "$GitHubUsername@users.noreply.github.com"

Write-Host ""
Write-Host "🔧 配置Git远程仓库..." -ForegroundColor Yellow

# 检查是否已有远程仓库
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "⚠️  检测到已存在的远程仓库: $existingRemote" -ForegroundColor Yellow
    $overwrite = Read-Host "是否覆盖现有远程仓库配置? (y/N)"
    if ($overwrite -eq 'y' -or $overwrite -eq 'Y') {
        git remote remove origin
        Write-Host "✅ 已移除旧的远程仓库配置" -ForegroundColor Green
    } else {
        Write-Host "❌ 用户取消操作" -ForegroundColor Red
        exit 1
    }
}

# 添加远程仓库
$repoUrl = "https://github.com/$GitHubUsername/$RepoName.git"
git remote add origin $repoUrl

Write-Host ""
Write-Host "🚀 创建GitHub仓库..." -ForegroundColor Yellow

# 使用GitHub CLI创建仓库
try {
    gh auth login --web
    gh repo create $RepoName --public --description "云夕AI网络小说创作平台 - 企业级模块化架构"
    Write-Host "✅ GitHub仓库创建成功" -ForegroundColor Green
} catch {
    Write-Host "⚠️  仓库可能已存在或创建失败，继续配置..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📤 推送代码到GitHub..." -ForegroundColor Yellow

# 确保在main分支
git checkout -b main 2>$null
git branch -M main

# 推送所有代码
try {
    git push -u origin main --force
    Write-Host "✅ 代码推送成功" -ForegroundColor Green
} catch {
    Write-Host "❌ 推送失败，可能需要身份验证" -ForegroundColor Red
    Write-Host "💡 请手动运行: git push -u origin main" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔄 设置自动备份..." -ForegroundColor Yellow

# 创建Git钩子
$hookPath = ".git/hooks/post-commit"
$hookContent = @"
#!/bin/sh
# 自动推送到远程仓库
git push origin main 2>/dev/null &
"@

Set-Content -Path $hookPath -Value $hookContent -Encoding UTF8

# 设置钩子可执行权限（Windows下通过Git Bash）
try {
    bash -c "chmod +x .git/hooks/post-commit"
    Write-Host "✅ Git钩子设置完成" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Git钩子权限设置失败，但不影响功能" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📊 验证配置..." -ForegroundColor Yellow

# 验证远程仓库连接
try {
    git ls-remote origin > $null
    Write-Host "✅ 远程仓库连接正常" -ForegroundColor Green
} catch {
    Write-Host "❌ 远程仓库连接失败" -ForegroundColor Red
}

# 显示配置信息
Write-Host ""
Write-Host "📋 配置完成信息:" -ForegroundColor Cyan
Write-Host "  GitHub用户: $GitHubUsername" -ForegroundColor White
Write-Host "  仓库名称: $RepoName" -ForegroundColor White
Write-Host "  远程地址: $repoUrl" -ForegroundColor White
Write-Host "  本地分支: main" -ForegroundColor White

$commitCount = (git log --oneline | Measure-Object).Count
Write-Host "  提交数量: $commitCount" -ForegroundColor White

Write-Host ""
Write-Host "🎉 GitHub备份系统设置完成！" -ForegroundColor Green
Write-Host ""
Write-Host "💡 后续使用:" -ForegroundColor Cyan
Write-Host "  npm run backup:manual `"备份消息`"  # 手动备份" -ForegroundColor White
Write-Host "  npm run backup:watch              # 启动自动监控" -ForegroundColor White
Write-Host "  npm run backup:verify             # 验证备份系统" -ForegroundColor White

Write-Host ""
Write-Host "🔗 GitHub仓库地址: https://github.com/$GitHubUsername/$RepoName" -ForegroundColor Green

# 自动启动监控（可选）
if ($AutoSetup) {
    Write-Host ""
    Write-Host "🔄 启动自动备份监控..." -ForegroundColor Yellow
    Start-Process -FilePath "npm" -ArgumentList "run", "backup:watch" -NoNewWindow
    Write-Host "✅ 自动备份监控已启动" -ForegroundColor Green
}

Write-Host ""
Write-Host "按任意键继续..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
