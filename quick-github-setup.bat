@echo off
echo 🚀 云夕AI平台 - 快速GitHub设置
echo ===============================

echo.
echo 📋 请按照以下步骤操作：
echo.
echo 1. 访问 https://github.com/new
echo 2. 创建名为 "YUNXI_AI" 的公开仓库
echo 3. 不要初始化README、.gitignore或license
echo 4. 创建完成后，复制仓库的HTTPS地址
echo.

set /p GITHUB_USERNAME="请输入您的GitHub用户名: "
if "%GITHUB_USERNAME%"=="" (
    echo ❌ GitHub用户名不能为空
    pause
    exit /b 1
)

echo.
echo 🔧 配置Git用户信息...
git config --global user.name "%GITHUB_USERNAME%"
git config --global user.email "%GITHUB_USERNAME%@users.noreply.github.com"

echo.
echo 🔧 配置远程仓库...

REM 检查是否已有远程仓库
git remote get-url origin >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  检测到已存在的远程仓库
    set /p OVERWRITE="是否覆盖现有配置? (y/N): "
    if /i "%OVERWRITE%"=="y" (
        git remote remove origin
        echo ✅ 已移除旧的远程仓库配置
    ) else (
        echo ❌ 用户取消操作
        pause
        exit /b 1
    )
)

REM 添加远程仓库
git remote add origin https://github.com/%GITHUB_USERNAME%/YUNXI_AI.git

echo.
echo 📤 推送代码到GitHub...
git branch -M main

REM 尝试推送
git push -u origin main --force
if %errorlevel% neq 0 (
    echo.
    echo ❌ 推送失败！可能的原因：
    echo   1. 仓库尚未在GitHub上创建
    echo   2. 需要身份验证
    echo.
    echo 💡 请确保：
    echo   1. 已在GitHub创建 YUNXI_AI 仓库
    echo   2. 已配置Git身份验证 (git config --global credential.helper manager)
    echo.
    echo 🔄 手动推送命令：
    echo   git push -u origin main --force
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ GitHub设置完成！
echo.
echo 📊 配置信息：
echo   GitHub用户: %GITHUB_USERNAME%
echo   远程仓库: https://github.com/%GITHUB_USERNAME%/YUNXI_AI
echo   本地分支: main

for /f %%i in ('git log --oneline ^| find /c /v ""') do set COMMIT_COUNT=%%i
echo   提交数量: %COMMIT_COUNT%

echo.
echo 🎉 备份系统已激活！
echo.
echo 💡 后续使用：
echo   npm run backup:manual "备份消息"  # 手动备份
echo   npm run backup:verify             # 验证系统
echo   npm run github:status             # 查看状态
echo.
echo 🔗 GitHub仓库: https://github.com/%GITHUB_USERNAME%/YUNXI_AI
echo.

pause
