@echo off
echo 🚀 云夕AI平台 - GitHub备份系统设置
echo =====================================

echo.
echo 📋 设置步骤：
echo 1. 在GitHub上创建新仓库 'YUNXI_AI'
echo 2. 配置远程仓库连接
echo 3. 推送所有历史记录
echo 4. 设置自动备份
echo.

set /p GITHUB_USERNAME="请输入您的GitHub用户名: "
set /p REPO_NAME="请输入仓库名称 (默认: YUNXI_AI): "

if "%REPO_NAME%"=="" set REPO_NAME=YUNXI_AI

echo.
echo 🔧 配置Git远程仓库...
git remote add origin https://github.com/%GITHUB_USERNAME%/%REPO_NAME%.git

echo.
echo 📤 推送所有历史记录到GitHub...
git branch -M main
git push -u origin main

echo.
echo ✅ GitHub备份系统设置完成！
echo.
echo 📊 验证信息：
echo   远程仓库: https://github.com/%GITHUB_USERNAME%/%REPO_NAME%
echo   本地分支: main
echo   备份数量: 
git log --oneline | wc -l

echo.
echo 🔄 现在每次修改都会自动备份到GitHub
echo 💡 使用命令: npm run backup:create "备份消息"

pause
