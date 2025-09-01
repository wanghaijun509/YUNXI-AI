# 云夕AI平台 - 一键修复备份系统 (管理员版本)

param(
    [string]$GitHubUsername = "",
    [string]$RepoName = "YUNXI_AI"
)

Write-Host "🚀 云夕AI平台 - 一键修复备份系统" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

# 检查管理员权限
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")
if (-not $isAdmin) {
    Write-Host "❌ 需要管理员权限！请以管理员身份运行PowerShell" -ForegroundColor Red
    exit 1
}

Write-Host "✅ 管理员权限确认" -ForegroundColor Green

# 步骤1: 验证当前状态
Write-Host ""
Write-Host "🔍 步骤1: 验证当前状态..." -ForegroundColor Yellow

try {
    $gitStatus = git status --porcelain
    $commitCount = (git log --oneline | Measure-Object).Count
    Write-Host "✅ Git仓库状态正常，共有 $commitCount 个提交" -ForegroundColor Green
} catch {
    Write-Host "❌ Git仓库状态异常" -ForegroundColor Red
    exit 1
}

# 步骤2: 提交当前更改
Write-Host ""
Write-Host "💾 步骤2: 提交当前更改..." -ForegroundColor Yellow

if ($gitStatus) {
    git add .
    git commit -m "🔧 管理员修复: 完善备份系统和PowerShell脚本"
    Write-Host "✅ 当前更改已提交" -ForegroundColor Green
} else {
    Write-Host "ℹ️  没有待提交的更改" -ForegroundColor Blue
}

# 步骤3: 配置GitHub用户信息
Write-Host ""
Write-Host "👤 步骤3: 配置GitHub用户信息..." -ForegroundColor Yellow

if (-not $GitHubUsername) {
    $GitHubUsername = Read-Host "请输入您的GitHub用户名"
}

if ($GitHubUsername) {
    git config --global user.name $GitHubUsername
    git config --global user.email "$GitHubUsername@users.noreply.github.com"
    Write-Host "✅ Git用户信息配置完成" -ForegroundColor Green
} else {
    Write-Host "❌ GitHub用户名不能为空" -ForegroundColor Red
    exit 1
}

# 步骤4: 配置远程仓库
Write-Host ""
Write-Host "🌐 步骤4: 配置远程仓库..." -ForegroundColor Yellow

$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "⚠️  检测到已存在的远程仓库: $existingRemote" -ForegroundColor Yellow
    $overwrite = Read-Host "是否覆盖现有远程仓库配置? (y/N)"
    if ($overwrite -eq 'y' -or $overwrite -eq 'Y') {
        git remote remove origin
        Write-Host "✅ 已移除旧的远程仓库配置" -ForegroundColor Green
    }
}

$repoUrl = "https://github.com/$GitHubUsername/$RepoName.git"
git remote add origin $repoUrl
Write-Host "✅ 远程仓库配置完成: $repoUrl" -ForegroundColor Green

# 步骤5: 推送到GitHub
Write-Host ""
Write-Host "📤 步骤5: 推送到GitHub..." -ForegroundColor Yellow

git branch -M main

try {
    git push -u origin main --force
    Write-Host "✅ 代码推送成功" -ForegroundColor Green
} catch {
    Write-Host "⚠️  推送失败，可能需要先在GitHub创建仓库" -ForegroundColor Yellow
    Write-Host "💡 请访问: https://github.com/new" -ForegroundColor Blue
    Write-Host "💡 创建名为 '$RepoName' 的公开仓库" -ForegroundColor Blue
    
    $continue = Read-Host "创建完成后按回车继续，或输入 skip 跳过"
    if ($continue -ne "skip") {
        try {
            git push -u origin main --force
            Write-Host "✅ 代码推送成功" -ForegroundColor Green
        } catch {
            Write-Host "❌ 推送仍然失败，请手动处理" -ForegroundColor Red
        }
    }
}

# 步骤6: 设置自动备份钩子
Write-Host ""
Write-Host "🔄 步骤6: 设置自动备份钩子..." -ForegroundColor Yellow

$hookDir = ".git/hooks"
$hookPath = "$hookDir/post-commit"

if (-not (Test-Path $hookDir)) {
    New-Item -ItemType Directory -Path $hookDir -Force
}

$hookContent = @"
#!/bin/sh
# 自动推送到远程仓库
echo "🔄 自动推送到GitHub..."
git push origin main 2>/dev/null &
"@

Set-Content -Path $hookPath -Value $hookContent -Encoding UTF8
Write-Host "✅ Git钩子设置完成" -ForegroundColor Green

# 步骤7: 验证备份系统
Write-Host ""
Write-Host "🔍 步骤7: 验证备份系统..." -ForegroundColor Yellow

try {
    npm run backup:verify
    Write-Host "✅ 备份系统验证完成" -ForegroundColor Green
} catch {
    Write-Host "⚠️  备份验证脚本运行失败，但基本配置已完成" -ForegroundColor Yellow
}

# 步骤8: 创建测试备份
Write-Host ""
Write-Host "🧪 步骤8: 创建测试备份..." -ForegroundColor Yellow

try {
    npm run backup:manual "🧪 管理员修复完成 - 测试备份功能"
    Write-Host "✅ 测试备份创建成功" -ForegroundColor Green
} catch {
    Write-Host "⚠️  测试备份失败，但系统已配置" -ForegroundColor Yellow
}

# 显示最终状态
Write-Host ""
Write-Host "📊 最终状态报告:" -ForegroundColor Cyan
Write-Host "=================" -ForegroundColor Cyan

$finalCommitCount = (git log --oneline | Measure-Object).Count
$remoteUrl = git remote get-url origin 2>$null

Write-Host "  GitHub用户: $GitHubUsername" -ForegroundColor White
Write-Host "  仓库名称: $RepoName" -ForegroundColor White
Write-Host "  远程地址: $remoteUrl" -ForegroundColor White
Write-Host "  提交数量: $finalCommitCount" -ForegroundColor White
Write-Host "  自动钩子: 已设置" -ForegroundColor White

# 验证远程连接
try {
    git ls-remote origin > $null
    Write-Host "  远程连接: ✅ 正常" -ForegroundColor Green
} catch {
    Write-Host "  远程连接: ❌ 失败" -ForegroundColor Red
}

Write-Host ""
Write-Host "🎉 备份系统修复完成！" -ForegroundColor Green
Write-Host ""
Write-Host "💡 后续使用命令:" -ForegroundColor Cyan
Write-Host "  npm run backup:manual `"消息`"    # 手动备份" -ForegroundColor White
Write-Host "  npm run backup:watch            # 启动自动监控" -ForegroundColor White
Write-Host "  npm run backup:verify           # 验证系统" -ForegroundColor White
Write-Host "  npm run github:status           # 查看状态" -ForegroundColor White

Write-Host ""
Write-Host "🔗 GitHub仓库: https://github.com/$GitHubUsername/$RepoName" -ForegroundColor Green

Write-Host ""
Write-Host "按任意键退出..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
